<?php if ( ! defined( 'ABSPATH' ) ) exit; // Exit if accessed directly

use CouponsPlus\Original\Events\Handler\BuiltIn\OriginalShortCodesRegistratorHandler;

return [
    'init' => OriginalShortCodesRegistratorHandler::class
];