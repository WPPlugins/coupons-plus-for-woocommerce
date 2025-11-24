<?php

namespace CouponsPlus\Original\Events\Handler;

#[\AllowDynamicProperties]
Abstract Class GlobalEventsValidator
{
    abstract public function canBeExecuted() : bool;
}