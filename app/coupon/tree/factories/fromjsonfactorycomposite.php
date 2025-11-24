<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Coupon\Tree\Abilities\CreatableFromJSON;

abstract class FromJSONFactoryComposite implements CreatableFromJSON
{
    protected $creatableFromJSON;

    public function __construct(CreatableFromJSON $creatableFromJSON)
    {
        $this->creatableFromJSON = $creatableFromJSON;
    } 
}