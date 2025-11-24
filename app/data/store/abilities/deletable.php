<?php

namespace CouponsPlus\App\Data\Store\Abilities;

interface Deletable
{
    public function canBeDeleted() : bool;
    public function delete() : void;
}