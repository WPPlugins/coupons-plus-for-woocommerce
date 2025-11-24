<?php

namespace CouponsPlus\App\Conditions;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\Original\Collections\TypedCollection;

#[\AllowDynamicProperties]
Class ItemsSetCollection extends TypedCollection
{
    const TYPE = ItemsSet::class;
}