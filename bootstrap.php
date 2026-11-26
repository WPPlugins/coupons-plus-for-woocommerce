<?php if ( ! defined( 'ABSPATH' ) ) exit; // Exit if accessed directly

use CouponsPlus\Original\Autoloading\Autoloader;
use CouponsPlus\Original\Environment\Env;

# has to be the very first one so that we may use deps on Env::class
require (function_exists('plugin_dir_path')? plugin_dir_path(__FILE__) : __DIR__) .'/vendor/autoload.php';
require (function_exists('plugin_dir_path')? plugin_dir_path(__FILE__) : '') . 'original/environment/env.php';

Env::set(__FILE__);

require Env::directory().'original/autoloading/autoloader.php';

Autoloader::register();

require Env::directory().'app/coupon/tree/testable/testablehooks.php';
