<?php

namespace CouponsPlus\App\Coupon\Attributes\Abilities;

interface WithSelectedValues
{
    public function useValues(array $values);
}