<?php if ( ! defined( 'ABSPATH' ) ) exit; // Exit if accessed directly

# env.local.php:
## this file gets loaded on local dev env's only.
# it should never be commited to the repo as env.local.php since this always takes precedence over env.php

return [
    /**
     * These are plugin dependencies that use cases include: loaded in the php tests
     */
    'dependencies' => [
        // require it from the tmpdir
        ['woocommerce', '/Users/rafa/dev/sites/coupons-plus-wp/wp-content/plugins/woocommerce/woocommerce.php']
    ]
];
