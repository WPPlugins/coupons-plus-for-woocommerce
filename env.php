<?php

return array (
  'slug' => 'coupons-plus-for-woocommerce',
  'pluginFile' => 'coupons-plus-for-woocommerce.php',
  'requires' => 
  array (
    'wp' => 5.8,
    'php' => 7.4,
  ),
  'urls' => 
  array (
    'plugin' => '',
    'organization' => '',
    'api' => 'https://api.neblabs.com/coupons-plus/v1',
    'docs' => 'http://developer.couponsplus.app',
  ),
  'files' => 
  array (
    'plugin' => 
    array (
      'in' => 'index.php',
      'out' => '((slug)).php',
    ),
    'readme' => 'readme.md',
  ),
);