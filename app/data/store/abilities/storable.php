<?php

namespace CouponsPlus\App\Data\Store\Abilities;

interface Storable
{
    public function canBeStored() : bool;
    public function store() : void;
}