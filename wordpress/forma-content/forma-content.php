<?php
/**
 * Plugin Name: FORMA Content
 * Description: Architectural projects and editorial fields for FORMA.
 * Version: 1.0.0
 * Requires PHP: 8.0
 * Requires Plugins: advanced-custom-fields
 */

defined('ABSPATH') || exit;

add_action('init', static function (): void {
    register_post_type('forma_project', [
        'labels' => ['name' => 'Projects', 'singular_name' => 'Project', 'add_new_item' => 'Add project'],
        'public' => true,
        'show_in_rest' => true,
        'rest_base' => 'projects',
        'menu_icon' => 'dashicons-building',
        'rewrite' => false,
        'supports' => ['title', 'editor', 'excerpt', 'thumbnail', 'revisions'],
    ]);
    add_post_type_support('page', 'excerpt');
});

add_action('acf/init', static function (): void {
    $field = static function (string $name, string $label, string $type, array $settings = []): array {
        return array_merge([
            'key' => 'field_forma_' . $name,
            'name' => $name,
            'label' => $label,
            'type' => $type,
        ], $settings);
    };

    acf_add_local_field_group([
        'key' => 'group_forma_project',
        'title' => 'Project details',
        'show_in_rest' => 1,
        'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => 'forma_project']]],
        'fields' => [
            $field('location', 'Location', 'text'),
            $field('completion_year', 'Concept year', 'number', ['min' => 1900, 'max' => 2100, 'step' => 1]),
            $field('project_type', 'Project type', 'text'),
            $field('featured_project', 'Show in selected work', 'true_false', ['ui' => 1]),
        ],
    ]);

    acf_add_local_field_group([
        'key' => 'group_forma_home',
        'title' => 'Homepage editorial',
        'show_in_rest' => 1,
        'location' => [[['param' => 'page_type', 'operator' => '==', 'value' => 'front_page']]],
        'fields' => [
            $field('hero_headline', 'Hero headline', 'text'),
            $field('hero_introduction', 'Hero introduction', 'textarea', ['rows' => 3]),
            $field('hero_image', 'Hero photograph', 'image', ['return_format' => 'id']),
            $field('studio_heading', 'Studio heading', 'text'),
            $field('studio_description', 'Studio description', 'textarea', ['rows' => 4]),
            $field('contact_heading', 'Contact heading', 'text'),
            $field('contact_description', 'Contact description', 'textarea', ['rows' => 3]),
            $field('contact_label', 'Contact button label', 'text'),
            $field('contact_email', 'Contact email', 'email'),
        ],
    ]);
});
