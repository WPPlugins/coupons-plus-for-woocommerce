<?php

namespace CouponsPlus\App\Conditions\Stubs\Conditions;

use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\App\Coupon\Abilities\DashboardCardData;

class AccountRegistrationDate implements DashboardCardData
{
    const TYPE = 'UserRegistrationTime'; // DONT CHANGE THIS SINCE IT'S USED FOR BC

    static public function getName() : string
    {
        return __('Account Registration Date', 'coupons-plus-for-woocommerce');
    }

    static public function getDescription() : string
    {
        return '';
    }

    static public function getUseCases(): Collection
    {
        return new Collection([
            __('Restrict offers to customers registered in a specific date range.', 'coupons-plus-for-woocommerce'),
        ]);
    }

    static public function getNotes() : array
    {
        return [
        ];
    }
}
