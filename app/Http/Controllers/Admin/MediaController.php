<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Media', [
            'media' => Media::orderBy('folder')->orderBy('path')->get(),
            'folders' => Media::query()->distinct()->orderBy('folder')->pluck('folder')->filter()->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'files' => ['required', 'array', 'max:20'],
            'files.*' => ['file', 'mimes:jpg,jpeg,png,webp,avif,gif,svg,pdf', 'max:8192'],
            'alt' => ['nullable', 'string', 'max:255'],
        ]);
        $dir = public_path('images/uploads/'.now()->format('Y/m'));
        File::ensureDirectoryExists($dir);
        foreach ($request->file('files') as $file) {
            $name = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'image';
            $name .= '-'.Str::lower(Str::random(6)).'.'.strtolower($file->getClientOriginalExtension());
            $file->move($dir, $name);
            $full = $dir.'/'.$name;
            $size = @getimagesize($full) ?: [null, null];
            Media::create([
                'path' => '/images/uploads/'.now()->format('Y/m').'/'.$name, 'folder' => 'uploads',
                'alt' => $request->input('alt'), 'title' => Str::headline(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)),
                'width' => $size[0], 'height' => $size[1], 'bytes' => filesize($full), 'source' => 'Upload',
            ]);
        }
        Activity::record('Uploaded '.count($request->file('files')).' file(s)', 'Media');

        return back()->with('success', 'Uploaded');
    }

    public function update(Request $request, Media $media): RedirectResponse
    {
        $media->fill($request->validate([
            'alt' => ['nullable', 'string', 'max:255'],
            'title' => ['nullable', 'string', 'max:255'],
            'caption' => ['nullable', 'string', 'max:1000'],
            'license' => ['nullable', 'string', 'max:255'],
        ]))->save();
        Activity::record('Updated media “'.basename($media->path).'”', 'Media');

        return back()->with('success', 'Saved');
    }

    public function destroy(Media $media): RedirectResponse
    {
        // Only uploaded files are removed from disk; the site's own assets just leave the library.
        if (str_starts_with($media->path, '/images/uploads/')) {
            File::delete(public_path(ltrim($media->path, '/')));
        }
        $media->delete();
        Activity::record('Deleted media “'.basename($media->path).'”', 'Media');

        return back()->with('success', 'Deleted');
    }
}
