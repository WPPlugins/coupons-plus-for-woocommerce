<?php

namespace CouponsPlusDependencies\Cmixin\BusinessDay\Laravel;

use Closure;
use CouponsPlusDependencies\Cmixin\BusinessDay;
use DateTimeInterface;
use CouponsPlusDependencies\Illuminate\Support\Facades\Date;
use CouponsPlusDependencies\Illuminate\Support\ServiceProvider as ServiceProviderBase;
class ServiceProvider extends ServiceProviderBase
{
    public function boot()
    {
        $config = $this->app->get('config')->get('carbon.holidays');
        if ($config instanceof Closure) {
            $config = $config($this->app);
        }
        if (is_array($config) && isset($config['region'])) {
            $classes = array_filter(['Carbon\Carbon', 'Carbon\CarbonImmutable', 'Illuminate\Support\Carbon'], 'class_exists');
            // @codeCoverageIgnoreStart
            if (class_exists('CouponsPlusDependencies\Illuminate\Support\Facades\Date') && ($now = Date::now()) instanceof DateTimeInterface && !in_array($class = get_class($now), $classes)) {
                $classes[] = $class;
            }
            // @codeCoverageIgnoreEnd
            BusinessDay::enable($classes, $config);
        }
    }
    public function register()
    {
        // Needed for Laravel < 5.3 compatibility
    }
}
