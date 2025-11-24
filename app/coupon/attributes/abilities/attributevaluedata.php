<?php

namespace CouponsPlus\app\coupon\attributes\abilities;

use CouponsPlus\Original\Characters\StringManager;

interface AttributeValueData
{
    public function getId();
    //the key (string) eg: color
    public function getKey(): StringManager;
    public function getValue(): StringManager;
    public function getAttribute() : AttributeData;
}