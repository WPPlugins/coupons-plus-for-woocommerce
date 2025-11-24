<?php

namespace CouponsPlus\App\Conditions\BuiltIn\Conditions\Time;

use CouponsPlus\App\Conditions\BuiltIn\Conditions\Time\Abilities\CheckableTime;

abstract class TimeCheckerComposite implements CheckableTime
{
    /**
     * @var CheckableTime[]
     */
    protected array $timeCheckers;

    /**
     * @param CheckableTime[] $timeCheckers
     */
    public function __construct(...$timeCheckers)
    {
        $this->timeCheckers = $timeCheckers;
    }
}