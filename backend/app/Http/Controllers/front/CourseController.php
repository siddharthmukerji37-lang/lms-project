<?php

namespace App\Http\Controllers\front;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Chapter;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\Level;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class CourseController extends Controller
{
    // this method will returnt all course for particular user
    public function index() {}

    //this method store/save data into database as draft
    public function store(Request $request)
    {

        $validator = Validator::make($request->all(), [
            'title' => 'required|min:5'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }
        $course = new Course();
        $course->title = $request->title;
        $course->status = 0;
        $course->user_id = $request->user()->id;
        $course->save();

        return response()->json([
            'status' => 200,
            'data' => $course,
            'message' => 'course has been successfully'
        ], 200);
    }

    public function show($id)
    {
        $course = Course::with(['chapters', 'chapters.lessons'])->find($id);
        if ($course == null) {
            return response()->json([
                'status' => 404,
                'message' => 'course not found'
            ], 404);
        }
        return response()->json([
            'status' => 200,
            'data' => $course,
        ], 200);
    }

    public function update(Request $request, $id)
    {

        $course = Course::find($id);

        if ($course == null) {
            return response()->json([
                'status' => 404,
                'message' => 'course not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|min:5',
            'category' => 'required',
            'level' => 'required',
            'language' => 'required',
            'cross_price' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }

        $course->title = $request->title;
        $course->category_id = $request->category;
        $course->level_id = $request->level;
        $course->language_id = $request->language;
        $course->price = $request->sell_price;
        $course->cross_price = $request->cross_price;
        $course->description = $request->description;
        $course->save();

        return response()->json([
            'status' => 200,
            'data' => $course,
            'message' => 'course has update successfully'
        ], 200);
    }



    public function MetaData()
    {
        $categories = Category::all();
        $levels = Level::all();
        $languages = Language::all();

        return response()->json([
            'status' => 200,
            'categories' => $categories,
            'levels' => $levels,
            'languages' => $languages
        ], 200);
    }

    public function saveCourseImage($id, Request $request)
    {

        $course = Course::find($id);

        if ($course == null) {
            return response()->json([
                'status' => 404,
                'message' => 'course not found',
            ], 404);
        }
        $validator = Validator::make($request->all(), [
            'image' => 'required|image|mimes:jpeg,png,jpg,gif'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors(),
            ], 400);
        }
        if ($course->image != "") {
            if (File::exists(public_path('uploads/course/' . $course->image))) {
                File::delete(public_path('uploads/course/' . $course->image));
            }
            if (File::exists(public_path('uploads/course/small/' . $course->image))) {
                File::delete(public_path('uploads/course/small/' . $course->image));
            }
        }
        $image = $request->file('image');
        $ext = $image->getClientOriginalExtension();
        $imageName = strtotime('now') . '-' . $id . '.' . $ext;
        $image->move(public_path('uploads/course'), $imageName);

        //create small image
        $manager = new ImageManager(Driver::class);
        $img = $manager->read(public_path('uploads/course/' . $imageName));

        // crop the best fitting 5:3 (600x360) ratio and resize to 600x360 pixel
        $img->cover(750, 450);
        $img->save(public_path('uploads/course/small/' . $imageName));

        $course->image = $imageName;
        $course->save();

        return response()->json([
            'status' => 200,
            'data' => $course,
            'message' => 'image uploads successfully',
        ], 200);
    }

    public function changeStatus($id, Request $request)
    {

        $course = Course::find($id);

        if ($course == null) {
            return response()->json([
                'status' => 404,
                'message' => 'course not found',
            ], 404);
        }
        // one chapter lesson video required
        $chapters= Chapter::where('course_id',$id)->pluck('id')->toArray();
        if(count($chapters) == 0){
          return response()->json([
            'status' => 200,
            'course' => $course,
            'message' => 'A chapter is reqiured before you can publish the course ',
        ], 200);

        }

        $lessonCount = Lesson::whereIn('chapter_id',$chapters)->where('status',1)->whereNotNull('video')->count();
         if($lessonCount == 0){
          return response()->json([
            'status' => 200,
            'course' => $course,
            'message' => 'At list one Lesson with video required you can publish this course',
        ], 200);

        }

        $course->status = $request->status;
        $course->save();
        $message = ($course->status === 1 ? 'course publish successfully' : 'course unpublish successfully');
        return response()->json([
            'status' => 200,
            'course' => $course,
            'message' => $message,
        ], 200);
    }

    public function destroy($id, Request $request)
    {

        $course = Course::where('id', $id)->where('user_id', $request->user()->id)->first();

        if ($course == null) {
            return response()->json([
                'status' => 404,
                'message' => 'course not found',
            ], 404);
        }
        $chapters = Chapter::where('course_id', $course->id)->get();

        if (!empty($chapters)) {
            foreach ($chapters as $chapter) {
                $lessons = Lesson::where('chapter_id', $chapter->id)->get();
                if (!empty($lessons)) {
                    foreach ($lessons as $lesson) {
                        if ($lesson->video != "") {
                            if (File::exists(public_path('uploads/course/videos/' . $lesson->video))) {
                                File::delete(public_path('uploads/course/videos/' . $lesson->video));
                            }
                        }
                    }
                }
            }
        }

        if ($course->image != "") {
            if (File::exists(public_path('uploads/course/small/' . $course->image))) {
                File::delete(public_path('uploads/course/small/' . $course->image));
            }
            if (File::exists(public_path('uploads/course/' . $course->image))) {
                File::delete(public_path('uploads/course/' . $course->image));
            }
        }

        $course->delete();
         return response()->json([
                'status' => 200,
                'message' => 'course deleted successfully',
            ], 200);
    }
}
