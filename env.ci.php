<?php if ( ! defined( 'ABSPATH' ) ) exit; // Exit if accessed directly

## this file gets loaded on the ci only. merged of course with the main env.php

return [
    /**
     * These are plugin dependencies that use cases include: loaded in the php tests
    */
    'dependencies' => [
        // require it from the tmpdir
        ['woocommerce', '$TMPDIR/woocommerce/woocommerce.php']
    ]
];
