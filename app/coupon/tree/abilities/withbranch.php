<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

interface WithBranch
{
    public function getBranch() : ?Branch;
    public function setBranch(Branch $branch) : void;
}