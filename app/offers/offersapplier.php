<?php

namespace CouponsPlus\App\Offers;

use CouponsPlus\App\Offers\Abilities\OfferApplier;
use CouponsPlus\Original\Collections\Collection;

class OffersApplier
{

    private Collection $offerAppliers;

    public function __construct()
    {
        // hard-coded here for now for convenience until we have the need to inject this.
        $this->offerAppliers = new Collection([
            new CartItemDiscountApplier,
            new FixedCartDiscountApplier,
            new ShippingDiscountApplier
        ]);
    }

    public function apply(Collection $discounts)
    {
        $discounts->forEvery(function ($discount) {
            /** @var OfferApplier|null $offerApplier */
            $offerApplier = $this->offerAppliers->find(fn(OfferApplier $offerApplier) => $offerApplier->canHandle($discount));

            if (!$offerApplier) {
                // log: applier not found for discount
                return;
            }

            $offerApplier->apply($discount);
        });
    }
}