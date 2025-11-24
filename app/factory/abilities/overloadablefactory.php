<?php

namespace CouponsPlus\App\Factory\Abilities;

interface OverloadableFactory
{
    public function canCreate( $value) : bool; 
}