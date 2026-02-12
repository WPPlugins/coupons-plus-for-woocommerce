<?php

namespace CouponsPlus\App\Conditions\BuiltIn\Conditions;

use CouponsPlus\App\Conditions\Condition;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\Original\Collections\Mapper\Types;

#[\AllowDynamicProperties]
Class UserID extends Condition
{
    const TYPE = 'UserID';

    static public function getName() : string
    {
        return __('Specific Users', 'coupons-plus-for-woocommerce');
    }

    static public function getDescription() : string
    {
        return '';
    }

    static public function getUseCases(): Collection
    {
        return new Collection([
                              ]);
    }

    // desc:
    // USER MUST BE LOGGED IN (AKA HAVE AN ACCOUNT) FOR THESE CHECKS TO WORK,
    // IF THE USER IS NOT LOGGED IN (AKA A SIMPLE GUEST/VISITOR), THIS CONDITION WILL ALWAYS FAIL REGARDLESS OF
    // THE OPTIONS SET.
    public static function getOptions() : Collection
    {
        return new Collection([
                                  'ids' => Types::COLLECTION(),
                                  'inclusionType' => Types::STRING()->allowed([
                                      __('Eligible', 'coupons-plus-for-woocommerce') => 'allowed',
                                      __('Not Eligible', 'coupons-plus-for-woocommerce') => 'forbidden'
                                  ])->withDefault('allowed')
                              ]);
    }

    protected function test() : bool
    {
        (object) $user = wp_get_current_user();

        if (!$user->exists()) {
            return false;
        }
        
        $isUser = $this->options->ids->have($user->ID);

        return $this->options->inclusionType->is('allowed')? $isUser : !$isUser;
    }
}