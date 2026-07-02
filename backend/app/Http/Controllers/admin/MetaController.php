<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Language;
use App\Models\Level;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MetaController extends Controller
{
    // ─── CATEGORIES ───────────────────────────────────────────────────────────

    public function categories(): \Illuminate\Http\JsonResponse
    {
        $categories = Category::withCount('courses')->latest()->get();
        return response()->json(['status' => 200, 'data' => $categories]);
    }

    public function storeCategory(Request $request): \Illuminate\Http\JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name' => 'required|string|max:100|unique:categories,name',
        ]);
        if ($v->fails()) return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        $cat = Category::create(['name' => $request->name, 'status' => 1]);
        return response()->json(['status' => 201, 'message' => 'Category created.', 'data' => $cat], 201);
    }

    public function updateCategory(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $cat = Category::find($id);
        if (!$cat) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $v = Validator::make($request->all(), [
            'name' => "required|string|max:100|unique:categories,name,{$id}",
        ]);
        if ($v->fails()) return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        $cat->name = $request->name;
        if ($request->has('status')) $cat->status = $request->status;
        $cat->save();
        return response()->json(['status' => 200, 'message' => 'Category updated.', 'data' => $cat]);
    }

    public function toggleCategoryStatus(int $id): \Illuminate\Http\JsonResponse
    {
        $cat = Category::find($id);
        if (!$cat) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $cat->status = $cat->status == 1 ? 0 : 1;
        $cat->save();
        return response()->json(['status' => 200, 'data' => $cat]);
    }

    public function destroyCategory(int $id): \Illuminate\Http\JsonResponse
    {
        $cat = Category::find($id);
        if (!$cat) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $cat->delete();
        return response()->json(['status' => 200, 'message' => 'Category deleted.']);
    }

    // ─── LEVELS ───────────────────────────────────────────────────────────────

    public function levels(): \Illuminate\Http\JsonResponse
    {
        $levels = Level::withCount('courses')->latest()->get();
        return response()->json(['status' => 200, 'data' => $levels]);
    }

    public function storeLevel(Request $request): \Illuminate\Http\JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name' => 'required|string|max:100|unique:levels,name',
        ]);
        if ($v->fails()) return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        $level = Level::create(['name' => $request->name, 'status' => 1]);
        return response()->json(['status' => 201, 'message' => 'Level created.', 'data' => $level], 201);
    }

    public function updateLevel(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $level = Level::find($id);
        if (!$level) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $v = Validator::make($request->all(), [
            'name' => "required|string|max:100|unique:levels,name,{$id}",
        ]);
        if ($v->fails()) return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        $level->name = $request->name;
        if ($request->has('status')) $level->status = $request->status;
        $level->save();
        return response()->json(['status' => 200, 'message' => 'Level updated.', 'data' => $level]);
    }

    public function toggleLevelStatus(int $id): \Illuminate\Http\JsonResponse
    {
        $level = Level::find($id);
        if (!$level) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $level->status = $level->status == 1 ? 0 : 1;
        $level->save();
        return response()->json(['status' => 200, 'data' => $level]);
    }

    public function destroyLevel(int $id): \Illuminate\Http\JsonResponse
    {
        $level = Level::find($id);
        if (!$level) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $level->delete();
        return response()->json(['status' => 200, 'message' => 'Level deleted.']);
    }

    // ─── LANGUAGES ────────────────────────────────────────────────────────────

    public function languages(): \Illuminate\Http\JsonResponse
    {
        $languages = Language::withCount('courses')->latest()->get();
        return response()->json(['status' => 200, 'data' => $languages]);
    }

    public function storeLanguage(Request $request): \Illuminate\Http\JsonResponse
    {
        $v = Validator::make($request->all(), [
            'name' => 'required|string|max:100|unique:languages,name',
        ]);
        if ($v->fails()) return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        $lang = Language::create(['name' => $request->name, 'status' => 1]);
        return response()->json(['status' => 201, 'message' => 'Language created.', 'data' => $lang], 201);
    }

    public function updateLanguage(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $lang = Language::find($id);
        if (!$lang) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $v = Validator::make($request->all(), [
            'name' => "required|string|max:100|unique:languages,name,{$id}",
        ]);
        if ($v->fails()) return response()->json(['status' => 400, 'errors' => $v->errors()], 400);
        $lang->name = $request->name;
        if ($request->has('status')) $lang->status = $request->status;
        $lang->save();
        return response()->json(['status' => 200, 'message' => 'Language updated.', 'data' => $lang]);
    }

    public function toggleLanguageStatus(int $id): \Illuminate\Http\JsonResponse
    {
        $lang = Language::find($id);
        if (!$lang) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $lang->status = $lang->status == 1 ? 0 : 1;
        $lang->save();
        return response()->json(['status' => 200, 'data' => $lang]);
    }

    public function destroyLanguage(int $id): \Illuminate\Http\JsonResponse
    {
        $lang = Language::find($id);
        if (!$lang) return response()->json(['status' => 404, 'message' => 'Not found'], 404);
        $lang->delete();
        return response()->json(['status' => 200, 'message' => 'Language deleted.']);
    }
}
