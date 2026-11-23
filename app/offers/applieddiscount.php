<?php

namespace CouponsPlus\App\Offers;

class AppliedDiscount
{

    public string $cartItemKey;
    public string $uniqueKey;
    public string $offerType;
    public float $amountToDiscountOnThisCall;

    public function __construct(string $cartItemKey, string $uniqueKey, string $offerType, float $amountToDiscountOnThisCall)
    {
        $this->cartItemKey = $cartItemKey;
        $this->uniqueKey = $uniqueKey;
        $this->offerType = $offerType;
        $this->amountToDiscountOnThisCall = $amountToDiscountOnThisCall;
    }
}