<?php

namespace CouponsPlus\App\Compatibility\Wpml;

use CouponsPlus\Original\Collections\Collection;

interface Gettable
{
    public function get(int $objectId) : Collection; 
}