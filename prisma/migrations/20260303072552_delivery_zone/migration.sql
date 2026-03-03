-- CreateTable
CREATE TABLE "DeliveryZones" (
    "id" TEXT NOT NULL,
    "restaurant_id" TEXT NOT NULL,
    "minDistanceKm" TEXT NOT NULL,
    "deliveryFee" INTEGER NOT NULL,
    "EstimatedTimeMin" INTEGER NOT NULL,
    "EstimatedTimeMax" INTEGER NOT NULL,
    "isBolt" BOOLEAN NOT NULL,

    CONSTRAINT "DeliveryZones_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "DeliveryZones" ADD CONSTRAINT "DeliveryZones_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
