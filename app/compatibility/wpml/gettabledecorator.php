<?php

namespace CouponsPlus\App\Compatibility\Wpml;

use CouponsPlus\Original\Collections\Collection;

abstract class GettableDecorator implements Gettable
{
    protected $gettable;
    
    public function __construct(
        Gettable $gettable
    ) {
        $this->gettable = $gettable;
    }
}