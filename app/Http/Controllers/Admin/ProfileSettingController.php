<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProfileSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProfileSettingController extends Controller
{
    public function edit()
    {
        $settingsRaw = ProfileSetting::all();
        $settings = [];
        foreach ($settingsRaw as $s) {
            $val = json_decode($s->value, true);
            $settings[$s->key] = json_last_error() === JSON_ERROR_NONE ? $val : $s->value;
        }

        return Inertia::render('Admin/Profile/Index', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            'hero_image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ]);

        $data = $request->except(['_token', 'hero_image_file']);

        if ($request->hasFile('hero_image_file')) {
            $disk = (string) config('filesystems.media', 'public');
            $path = $request->file('hero_image_file')->store('profile', $disk);
            $data['hero_image'] = Storage::disk($disk)->url($path);
        }

        foreach ($data as $key => $val) {
            ProfileSetting::setVal($key, $val);
        }

        return back()->with('success', 'Pengaturan profil berhasil diperbarui.');
    }
}
