<?php

namespace CouponsPlusDependencies\Carbon\Doctrine;

use CouponsPlusDependencies\Carbon\Carbon;
use CouponsPlusDependencies\Doctrine\DBAL\Types\VarDateTimeType;
class DateTimeType extends VarDateTimeType implements CarbonDoctrineType
{
    /** @use CarbonTypeConverter<Carbon> */
    use CarbonTypeConverter;
}
