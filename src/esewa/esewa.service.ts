import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class EsewaService {
  constructor(
    private readonly configService: ConfigService,
    private readonly databaseService: DatabaseService,
  ) {}

  // ── Generate HMAC signature ───────────────────────────
  private generateSignature(
    totalAmount: number,
    transactionUuid: string,
  ): string {
    const productCode = this.configService.get<string>('ESEWA_PRODUCT_CODE');
    const secretKey = this.configService.get<string>('ESEWA_SECRET_KEY') ?? '';
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    return crypto
      .createHmac('sha256', secretKey)
      .update(message)
      .digest('base64');
  }

  // ── Initiate payment — returns form data ─────────────
  async initiatePayment(orderId: string, userId: string) {
    const order = await this.databaseService.order.findFirst({
      where: { id: orderId, userId },
    });

    if (!order) throw new BadRequestException('Order not found');

    const transactionUuid = orderId; // use orderId as unique transaction ID
    const totalAmount = order.totalAmount;
    const signature = this.generateSignature(totalAmount, transactionUuid);

    return {
      amount: totalAmount,
      tax_amount: 0,
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: this.configService.get<string>('ESEWA_PRODUCT_CODE'),
      product_service_charge: 0,
      product_delivery_charge: 0,
      success_url: this.configService.get<string>('ESEWA_SUCCESS_URL'),
      failure_url: this.configService.get<string>('ESEWA_FAILURE_URL'),
      signed_field_names: 'total_amount,transaction_uuid,product_code',
      signature,
      gateway_url: `${this.configService.get<string>('ESEWA_GATEWAY_URL')}/api/epay/main/v2/form`,
    };
  }

  // ── Verify payment after redirect ────────────────────
  async verifyPayment(encodedData: string) {
    type EsewaVerifyResponse = {
      transaction_uuid: string;
      total_amount: string;
      status: string;
      signed_field_names: string;
      signature: string;
      [key: string]: string; // ← allows dynamic field access in the map
    };

    const decodedData = JSON.parse(
      Buffer.from(encodedData, 'base64').toString('utf-8'),
    ) as EsewaVerifyResponse;

    const {
      transaction_uuid,
      total_amount: _,
      status,
      signed_field_names,
      signature,
    } = decodedData;

    const signedFields = signed_field_names.split(',');
    const message = signedFields
      .map((field: string) => `${field}=${decodedData[field]}`)
      .join(',');

    const secretKey = this.configService.get<string>('ESEWA_SECRET_KEY') ?? '';
    const expectedSignature = crypto
      .createHmac('sha256', secretKey)
      .update(message)
      .digest('base64');

    if (expectedSignature !== signature) {
      return `<html><body><h2>Payment verification failed</h2></body></html>`;
    }

    if (status === 'COMPLETE') {
      // Update order payment status
      await this.databaseService.order.update({
        where: { id: transaction_uuid },
        data: { paymentStatus: 'PAID' },
      });
      return `<html><body><script>window.ReactNativeWebView?.postMessage(JSON.stringify({success: true, transactionId: '${transaction_uuid}'}))</script><h2>Payment successful!</h2></body></html>`;
    }

    return `<html><body><script>window.ReactNativeWebView?.postMessage(JSON.stringify({success: false}))</script><h2>Payment failed</h2></body></html>`;
  }

  handleFailure() {
    return `<html><body><script>window.ReactNativeWebView?.postMessage(JSON.stringify({success: false, cancelled: true}))</script><h2>Payment cancelled</h2></body></html>`;
  }
}
