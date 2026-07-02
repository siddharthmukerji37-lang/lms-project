// import React, { useState } from 'react'
// import { FilePond, registerPlugin } from 'react-filepond'
// import 'filepond/dist/filepond.min.css'
// import FilePondPluginImageExifOrientation from 'filepond-plugin-image-exif-orientation'
// import FilePondPluginImagePreview from 'filepond-plugin-image-preview'
// import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
// import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css'
// registerPlugin(FilePondPluginImageExifOrientation, FilePondPluginImagePreview, FilePondPluginFileValidateType)
// import { apiUrl } from '../../../common/Config';
// import toast from 'react-hot-toast'

// const EditCover = ({ course, setCourse }) => {
//     const [files, setFiles] = useState([]);
//     const getToken = () => {
//     const raw = localStorage.getItem('userInfoLms');
//     return raw ? JSON.parse(raw).token : null;
// };
//     return (
//         <>
//             <div className="card shadow-lg border-0 mt-4">
//                 <div className="card-body p-4">
//                     <div className="d-flex justify-content-between">
//                         <h4 className='h5 mb-3'>Edit Cover</h4>
//                     </div>

//                     <FilePond
//                         acceptedFileTypes={['image/jpeg', 'image/jpg', 'image/png']}
//                         credits={false}
//                         files={files}
//                         onupdatefiles={setFiles}
//                         allowMultiple={false}
//                         maxFiles={1}
//                         server={{
//                             process: {
//                                 url: `${apiUrl}/save-course-image/${course.id}`,
//                                 method: 'POST',
//                                 headers: {
//                                     'Authorization': `Bearer ${getToken()}`
//                                 },
//                                 onload: (response) => {
//                                     response = JSON.parse(response);
//                                     toast.success(response.message);
//                                     // Only update the image — do NOT spread the whole course
//                                     // This prevents ManageChapter from re-fetching and clearing chapters
//                                     setCourse(prev => ({
//                                         ...prev,
//                                         course_small_image: response.data.course_small_image
//                                     }));
//                                     setFiles([]);
//                                 },
//                                 onerror: (errors) => {
//                                     console.log(errors)
//                                 },
//                             },
//                         }}
//                         name="image"
//                         labelIdle='Drag & Drop your files or <span class="filepond--label-action">Browse</span>'
//                     />
//                     {
//                         course.course_small_image && <img src={course.course_small_image} className='w-100 rounded' alt="no image" />
//                     }

//                 </div>
//             </div>
//         </>
//     )
// }

// export default EditCover


import React, { useState } from 'react'
import { FilePond, registerPlugin } from 'react-filepond'
import 'filepond/dist/filepond.min.css'
import FilePondPluginImageExifOrientation from 'filepond-plugin-image-exif-orientation'
import FilePondPluginImagePreview from 'filepond-plugin-image-preview'
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type'
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css'
registerPlugin(FilePondPluginImageExifOrientation, FilePondPluginImagePreview, FilePondPluginFileValidateType)
import { apiUrl } from '../../../common/Config'
import toast from 'react-hot-toast'

const EditCover = ({ course, setCourse }) => {
  const [files, setFiles] = useState([])

  const getToken = () => {
    const raw = localStorage.getItem('userInfoLms')
    return raw ? JSON.parse(raw).token : null
  }

  return (
    <div className="section-card">
      <div className="section-title">🖼 Cover Image</div>
      <p style={{ color: '#64748b', fontSize: 14, marginBottom: 22, marginTop: -8 }}>
        Upload a high-quality image (1280×720px recommended). This appears in search results and on your course page.
      </p>

      {/* Current image preview */}
      {course.course_small_image && (
        <div style={{ marginBottom: 22, position: 'relative', borderRadius: 14, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
          <img
            src={course.course_small_image}
            alt="Course cover"
            style={{ width: '100%', display: 'block', maxHeight: 260, objectFit: 'cover' }}
          />
          <div style={{
            position: 'absolute', top: 12, right: 12,
            background: '#10b981', color: '#fff',
            fontSize: 11, fontWeight: 700, borderRadius: 20, padding: '3px 10px',
          }}>
            ✓ Current Cover
          </div>
        </div>
      )}

      {/* Upload area */}
      <div style={{
        background: '#f8fafc', border: '2px dashed #e2e8f0', borderRadius: 14,
        padding: '8px', transition: 'border-color .15s',
      }}>
        <FilePond
          acceptedFileTypes={['image/jpeg', 'image/jpg', 'image/png']}
          credits={false}
          files={files}
          onupdatefiles={setFiles}
          allowMultiple={false}
          maxFiles={1}
          server={{
            process: {
              url: `${apiUrl}/save-course-image/${course.id}`,
              method: 'POST',
              headers: { Authorization: `Bearer ${getToken()}` },
              onload: (response) => {
                response = JSON.parse(response)
                toast.success(response.message)
                setCourse(prev => ({ ...prev, course_small_image: response.data.course_small_image }))
                setFiles([])
              },
              onerror: (err) => { console.log(err); toast.error('Upload failed.') },
            },
          }}
          name="image"
          labelIdle='<span style="font-size:14px">Drag &amp; drop or <span class="filepond--label-action">browse files</span></span><br><span style="font-size:12px;color:#94a3b8">PNG, JPG · up to 2MB · 1280×720 recommended</span>'
        />
      </div>

      <div style={{
        marginTop: 16, padding: '12px 16px', background: '#f0edff',
        borderRadius: 10, fontSize: 13, color: '#6c47ff',
        display: 'flex', alignItems: 'flex-start', gap: 8,
      }}>
        <span>💡</span>
        <span>Images are saved automatically on upload. No need to press any button.</span>
      </div>
    </div>
  )
}

export default EditCover
