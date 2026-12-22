<?php
/** Run through WP-CLI. Seed records by stable identifier and preserve editorial changes. */
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

function forma_existing(string $type, string $key): int {
    $query = get_posts([
        'post_type' => $type, 'post_status' => array_values(get_post_stati()),
        'meta_key' => '_forma_seed_key', 'meta_value' => $key,
        'fields' => 'ids', 'numberposts' => 1,
    ]);
    return (int) ($query[0] ?? 0);
}

function forma_media(string $key, string $alt): int {
    $existing = forma_existing('attachment', $key);
    if ($existing) {
        return $existing;
    }
    $filename = $key . '.jpg';
    $source = __DIR__ . '/media/' . $filename;
    $temporary = wp_tempnam($filename);
    if (!$temporary || !copy($source, $temporary)) {
        WP_CLI::error('Missing or unreadable seed asset: ' . $filename);
    }
    $id = media_handle_sideload(['name' => $filename, 'tmp_name' => $temporary], 0);
    if (is_wp_error($id)) {
        wp_delete_file($temporary);
        WP_CLI::error($id->get_error_message());
    }
    update_post_meta($id, '_forma_seed_key', $key);
    update_post_meta($id, '_wp_attachment_image_alt', $alt);
    return $id;
}

function forma_block(string $text, string $tag = 'p'): string {
    $block = $tag === 'h2' ? 'heading' : 'paragraph';
    $class = $tag === 'h2' ? ' class="wp-block-heading"' : '';
    return "<!-- wp:$block --><$tag$class>" . esc_html($text) . "</$tag><!-- /wp:$block -->\n\n";
}

function forma_image(int $id): string {
    $src = esc_url(wp_get_attachment_url($id));
    $alt = esc_attr(get_post_meta($id, '_wp_attachment_image_alt', true));
    return '<!-- wp:image {"id":' . $id . ',"sizeSlug":"full","linkDestination":"none"} -->'
        . '<figure class="wp-block-image size-full"><img src="' . $src . '" alt="' . $alt . '" class="wp-image-'
        . $id . '"/></figure><!-- /wp:image -->' . "\n\n";
}

function forma_record(string $key, array $post, array $fields = [], int $image = 0): int {
    $existing = forma_existing($post['post_type'], $key);
    if ($existing) {
        return $existing;
    }
    $id = wp_insert_post(wp_slash($post + [
        'post_name' => $key, 'post_status' => 'publish', 'comment_status' => 'closed',
        'meta_input' => ['_forma_seed_key' => $key],
    ]), true);
    if (is_wp_error($id)) {
        WP_CLI::error($id->get_error_message());
    }
    if ($image) {
        set_post_thumbnail($id, $image);
    }
    foreach ($fields as $name => $value) {
        update_field('field_forma_' . $name, $value, $id);
    }
    return $id;
}

$data = require __DIR__ . '/stories.php';
$media = [];
foreach ($data['media'] as $name => $alt) {
    $media[$name] = forma_media($name, $alt);
}

$home = forma_record('home', [
    'post_type' => 'page',
    'post_title' => 'Home',
    'post_excerpt' => 'FORMA is a fictional architecture and interiors studio exploring everyday life, material and landscape in Cyprus.',
], [
    'hero_headline' => 'Spaces shaped around life.',
    'hero_introduction' => 'Architecture and interiors for everyday life in Cyprus, shaped by light, landscape and the way we live.',
    'hero_image' => $media['courtyard'],
    'studio_heading' => 'A studio for architecture and interiors.',
    'studio_description' => 'FORMA is an architecture and interiors studio concept based in Cyprus. Our work starts with ordinary rituals: opening a window, setting the table, finding a quiet place to sit. From those small details, we imagine spaces with a lasting connection to their setting.',
    'contact_heading' => 'Let’s talk about space.',
    'contact_description' => 'Have a question about this portfolio demonstration? Get in touch.',
    'contact_label' => 'Email the studio',
    'contact_email' => 'hello@forma.example',
]);
if (!get_option('forma_seed_initialized')) {
    update_option('page_on_front', $home);
    update_option('show_on_front', 'page');
    update_option('forma_seed_initialized', 1);
}

foreach ($data['projects'] as $slug => [$title, $location, $year, $type, $featured, $photo, $excerpt, $opening, $heading, $closing]) {
    forma_record($slug, [
        'post_type' => 'forma_project', 'post_title' => $title, 'post_excerpt' => $excerpt,
        'post_content' => forma_block($opening) . forma_image($media[$photo . '-detail'])
            . forma_block($heading, 'h2') . forma_block($closing),
    ], [
        'location' => $location . ', Cyprus', 'completion_year' => $year,
        'project_type' => $type, 'featured_project' => $featured,
    ], $media[$photo]);
}

foreach ($data['journal'] as $slug => [$title, $date, $category, $photo, $excerpt, $opening, $heading, $closing]) {
    forma_record($slug, [
        'post_type' => 'post', 'post_title' => $title, 'post_excerpt' => $excerpt,
        'post_date' => $date . ' 12:00:00',
        'post_category' => [wp_create_category($category)],
        'post_content' => forma_block($opening) . forma_block($heading, 'h2') . forma_block($closing),
    ], [], $media[$photo]);
}

WP_CLI::success('FORMA demonstration content is available.');
