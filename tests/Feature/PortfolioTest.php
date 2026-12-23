<?php

namespace Tests\Feature;

use App\Models\ProfileSetting;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortfolioTest extends TestCase
{
    use RefreshDatabase;

    public function test_portfolio_page_can_be_rendered(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_projects_archive_page_can_be_rendered(): void
    {
        $response = $this->get('/projects');

        $response->assertStatus(200);
    }

    public function test_visitor_can_send_contact_message(): void
    {
        $response = $this->post('/contact', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'subject' => 'New Project Inquiry',
            'message' => 'Hello Ikbal, I would like to build a web application.',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'john@example.com',
            'name' => 'John Doe',
        ]);
    }

    public function test_contact_form_validates_required_fields(): void
    {
        $response = $this->post('/contact', [
            'name' => '',
            'email' => 'invalid-email',
            'message' => '',
        ]);

        $response->assertSessionHasErrors(['name', 'email', 'message']);
    }

    public function test_guest_cannot_access_admin_dashboard(): void
    {
        $response = $this->get('/dashboard');

        $response->assertRedirect(route('login'));
    }

    public function test_admin_can_access_dashboard_and_view_stats(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
    }

    public function test_admin_can_create_project(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/admin/projects', [
            'title' => 'Sample Super App',
            'category' => 'Full Stack',
            'description' => 'A comprehensive test application',
            'tech_stack' => 'Laravel, Vue.js',
            'demo_url' => 'https://example.com',
            'is_featured' => true,
            'order' => 1,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('projects', [
            'title' => 'Sample Super App',
        ]);
    }

    public function test_admin_can_upload_project_thumbnail_to_configured_media_disk(): void
    {
        Storage::fake('r2');
        config(['filesystems.media' => 'r2']);

        $user = User::factory()->create();
        $file = UploadedFile::fake()->image('thumb.jpg');

        $response = $this->actingAs($user)->post('/admin/projects', [
            'title' => 'Cloud Portfolio',
            'category' => 'Full Stack',
            'description' => 'Project stored on R2',
            'thumbnail_file' => $file,
        ]);

        $response->assertSessionHasNoErrors();

        $project = Project::where('title', 'Cloud Portfolio')->firstOrFail();
        $storedPath = 'projects/'.$file->hashName();

        Storage::disk('r2')->assertExists($storedPath);
        $this->assertSame(Storage::disk('r2')->url($storedPath), $project->thumbnail);
    }

    public function test_admin_can_update_project_thumbnail_on_configured_media_disk(): void
    {
        Storage::fake('r2');
        config(['filesystems.media' => 'r2']);

        $user = User::factory()->create();
        $project = Project::create([
            'title' => 'Existing App',
            'slug' => 'existing-app',
            'category' => 'Web',
            'description' => 'Initial description',
        ]);
        $file = UploadedFile::fake()->image('updated.png');

        $response = $this->actingAs($user)->put('/admin/projects/'.$project->id, [
            'title' => 'Existing App',
            'category' => 'Web',
            'description' => 'Updated description',
            'thumbnail_file' => $file,
        ]);

        $response->assertSessionHasNoErrors();

        $project->refresh();
        $storedPath = 'projects/'.$file->hashName();

        Storage::disk('r2')->assertExists($storedPath);
        $this->assertSame(Storage::disk('r2')->url($storedPath), $project->thumbnail);
    }

    public function test_admin_can_upload_hero_image_to_configured_media_disk(): void
    {
        Storage::fake('r2');
        config(['filesystems.media' => 'r2']);

        $user = User::factory()->create();
        $file = UploadedFile::fake()->image('hero.webp');

        $response = $this->actingAs($user)->post('/admin/settings', [
            'hero_image_file' => $file,
        ]);

        $response->assertSessionHasNoErrors();

        $storedPath = 'profile/'.$file->hashName();
        Storage::disk('r2')->assertExists($storedPath);
        $this->assertSame(
            Storage::disk('r2')->url($storedPath),
            ProfileSetting::getVal('hero_image'),
        );
    }

    public function test_admin_upload_rejects_non_image_files(): void
    {
        Storage::fake('r2');
        config(['filesystems.media' => 'r2']);

        $user = User::factory()->create();
        $invalidFile = UploadedFile::fake()->create('script.php', 10, 'application/x-php');

        $this->actingAs($user)->post('/admin/projects', [
            'title' => 'Bad Upload',
            'category' => 'Web',
            'description' => 'Should fail validation',
            'thumbnail_file' => $invalidFile,
        ])->assertSessionHasErrors('thumbnail_file');

        $this->actingAs($user)->post('/admin/settings', [
            'hero_image_file' => $invalidFile,
        ])->assertSessionHasErrors('hero_image_file');
    }
}
