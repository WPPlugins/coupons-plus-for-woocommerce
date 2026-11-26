<?php

namespace CouponsPlus\App\Handlers;

use CouponsPlus\Original\Environment\Env;
use CouponsPlus\Original\Events\Handler\EventHandler;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Error;

class ExamplesAPIHandler extends EventHandler
{
    protected $numberOfArguments = 1;
    protected $priority = 10;

    public function execute()
    {
        register_rest_route('coupons-plus/v1', '/docs/(?P<type>[a-zA-Z0-9_-]+)/examples/', [
            'methods' => WP_REST_Server::READABLE,
            'callback' => [$this, 'get_by_type' ],
            'permission_callback' => [$this, 'check_permissions'],
            'args' => [
                'type' => [
                    'type' => 'string',
                    'required' => true,
                    'description' => 'The type ID of the component. Example: InCategories',
                    'sanitize_callback' => 'sanitize_text_field',
                    'validate_callback' => function($param, $request, $key) {
                        return preg_match('/^[a-zA-Z0-9_-]+$/', $param) === 1;
                    },
                ],
                'prod_id' => [
                    'type' => 'number',
                    'required' => true,
                    'description' => '',
                    'sanitize_callback' => 'sanitize_text_field',
                    'validate_callback' => function($param, $request, $key) {
                        return preg_match('/^[0-9]+$/', $param) === 1;
                    },
                ]

            ]
        ]);
    }

    /**
     * Get preset by ID
     *
     * @param WP_REST_Request $request
     * @return WP_REST_Response|WP_Error
     */
    public function get_by_type(WP_REST_Request $request)
    {

        $type_id = $request->get_param('type');
        // coupons-plus/v1/docs/:type/examples/
        $api_url = $this->get_api_url("docs/{$type_id}/examples");
        $queryArguments = $this->getDefaultQueryArgs($request->get_header('X-WP-Nonce'), $request->get_param('prod_id'));

/*        return new WP_REST_Response([
            [
                'title' => 'Buy 1 of Product A + 1 of Product B for $99',
                'description' => 'This lets the customer buy both of these products for a total of $99 when buying one of each.',
                'image' => [
                    'url' => 'https://private-user-images.githubusercontent.com/37381922/665267548-39e89de9-6598-48fd-8068-2def5f525674.png?jwt=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJnaXRodWIuY29tIiwiYXVkIjoicmF3LmdpdGh1YnVzZXJjb250ZW50LmNvbSIsImtleSI6ImtleTUiLCJleHAiOjE3OTExNzgxOTksIm5iZiI6MTc5MTE3Nzg5OSwicGF0aCI6Ii8zNzM4MTkyMi82NjUyNjc1NDgtMzllODlkZTktNjU5OC00OGZkLTgwNjgtMmRlZjVmNTI1Njc0LnBuZz9YLUFtei1BbGdvcml0aG09QVdTNC1ITUFDLVNIQTI1NiZYLUFtei1DcmVkZW50aWFsPUFLSUFWQ09EWUxTQTUzUFFLNFpBJTJGMjAyNjEwMDUlMkZ1cy1lYXN0LTElMkZzMyUyRmF3czRfcmVxdWVzdCZYLUFtei1EYXRlPTIwMjYxMDA1VDA1MjQ1OVomWC1BbXotRXhwaXJlcz0zMDAmWC1BbXotU2lnbmF0dXJlPTNiNmYwYjE2ZTQxODE1MGFkMGMzN2Y2MTE4YTdiNmY2ZTE2MzdhYTBmMDY5NDk0NWM0MjBkYWFjYTk0MTBhZTcmWC1BbXotU2lnbmVkSGVhZGVycz1ob3N0JnJlc3BvbnNlLWNvbnRlbnQtdHlwZT1pbWFnZSUyRnBuZyJ9.z7NZF9K9a4ZljeSPZ8vDyEnwFM6ymm1jbwLk--wj5Rw',
                    'width' => 1640,
                    'height' => 1800,
                ]
            ]
        ], 200);*/
        $response = wp_remote_get(add_query_arg($queryArguments, $api_url), [
            'timeout' => 15,
            'sslverify' => $this->should_verify_ssl(),
            'headers' => [
                'Accept' => 'application/json',
            ]
        ]);

        if (is_wp_error($response)) {
            return new WP_Error(
                'examples_fetch_error',
                __('Failed to fetch examples from API', 'coupons-plus-for-woocommerce'),
                ['status' => 500]
            );
        }

        $status_code = wp_remote_retrieve_response_code($response);
        if ($status_code !== 200) {
            return new WP_Error(
                'examples_fetch_error',
                __('Failed to fetch from API', 'coupons-plus-for-woocommerce'),
                ['status' => $status_code]
            );
        }

        $body = wp_remote_retrieve_body($response);

        // Verify it's valid JSON and decode it
        $data = json_decode($body, true); // Decode to array
        if (json_last_error() !== JSON_ERROR_NONE) {
            return new WP_Error(
                'invalid_json',
                __('Invalid response from API', 'coupons-plus-for-woocommerce'),
                ['status' => 500]
            );
        }

        return new WP_REST_Response($data, 200);
    }

    /**
     * Check if user has permission to access presets
     *
     * @return bool
     */
    public function check_permissions(): bool
    {
        return current_user_can('manage_woocommerce') || current_user_can('manage_options');
    }

    /**
     * Get the API base URL
     * Can be overridden with a filter or constant for production
     *
     * @param string $endpoint
     * @return string
     */
    private function get_api_url(string $endpoint): string
    {
        return rtrim($this->getBaseUrl(), '/') . '/' . ltrim($endpoint, '/');
    }

    /**
     * SSL verification required on production domains
     */
    private function should_verify_ssl(): bool
    {
        $api_url = $this->getBaseUrl();

        // Disable SSL verification for local development domains ONLY
        if (strpos($api_url, '.test') !== false || strpos($api_url, '.local') !== false || strpos($api_url, 'localhost') !== false) {
            return false;
        }

        // Enable SSL verification for production domains
        return true;
    }

    /**
     * @return mixed|string|null
     */
    private function getBaseUrl()
    {
        return Env::envData()['urls']['api'];
    }

    /**
     * @return array
     */
    public function getDefaultQueryArgs(string $nonce, string $prodId): array
    {
        $queryArguments = [
            'site' => get_site_url(),
            'ref' => wp_hash($nonce),
            'target' => wp_hash($prodId),
        ];
        return $queryArguments;
    }
}
