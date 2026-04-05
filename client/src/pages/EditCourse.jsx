import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const API_URL = import.meta.env.VITE_API_URL || '/api'

export default function EditCourse() {
  const { id } = useParams()
  const navigate = useNavigate()
  const token = useAuthStore(state => state.token)
  const user = useAuthStore(state => state.user)
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    instructorName: '',
    instructorAvatar: '',
    description: '',
    thumbnail: '',
    category: '',
    level: 'beginner',
    price: '',
    discountPrice: '',
    trailer: '',
    language: 'Urdu',
    requirements: '',
    whatYouWillLearn: '',
    tags: '',
    sections: [
      {
        title: 'Section 1',
        order: 1,
        lectures: [
          {
            title: 'Lecture 1',
            videoUrl: '',
            duration: '',
            isPreview: false,
            order: 1
          }
        ]
      }
    ]
  })
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [instructorAvatarPreview, setInstructorAvatarPreview] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const res = await axios.get(`${API_URL}/courses/${id}`)
        const course = res.data
        setFormData({
          title: course.title || '',
          subtitle: course.subtitle || '',
          instructorName: course.instructorName || course.instructor?.name || '',
          instructorAvatar: course.instructorAvatar || course.instructor?.avatar || '',
          description: course.description || '',
          thumbnail: course.thumbnail || '',
          category: course.category || '',
          level: course.level || 'beginner',
          price: course.price || '',
          discountPrice: course.discountPrice || '',
          trailer: course.trailer || '',
          language: course.language || 'Urdu',
          requirements: course.requirements?.join(', ') || '',
          whatYouWillLearn: course.whatYouWillLearn?.join(', ') || '',
          tags: course.tags?.join(', ') || '',
          sections: course.sections?.length > 0 ? course.sections : [
            {
              title: 'Section 1',
              order: 1,
              lectures: [
                {
                  title: 'Lecture 1',
                  videoUrl: '',
                  duration: '',
                  isPreview: false,
                  order: 1
                }
              ]
            }
          ]
        })
        setThumbnailPreview(course.thumbnail || '')
        setInstructorAvatarPreview(course.instructorAvatar || course.instructor?.avatar || '')
      } catch (error) {
        toast.error('Unable to load course details')
      }
    }

    loadCourse()
  }, [id])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      setFormData((prev) => ({ ...prev, thumbnail: dataUrl }))
      setThumbnailPreview(dataUrl)
    }
    reader.readAsDataURL(file)
  }

  const handleInstructorAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      setFormData((prev) => ({ ...prev, instructorAvatar: dataUrl }))
      setInstructorAvatarPreview(dataUrl)
    }
    reader.readAsDataURL(file)
  }

  const addSection = () => {
    setFormData((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          title: `Section ${prev.sections.length + 1}`,
          order: prev.sections.length + 1,
          lectures: [
            {
              title: 'Lecture 1',
              videoUrl: '',
              duration: '',
              isPreview: false,
              order: 1
            }
          ]
        }
      ]
    }))
  }

  const removeSection = (sectionIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, index) => index !== sectionIndex)
    }))
  }

  const updateSectionTitle = (sectionIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section, index) =>
        index === sectionIndex ? { ...section, title: value } : section
      )
    }))
  }

  const addLecture = (sectionIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              lectures: [
                ...section.lectures,
                {
                  title: `Lecture ${section.lectures.length + 1}`,
                  videoUrl: '',
                  duration: '',
                  isPreview: false,
                  order: section.lectures.length + 1
                }
              ]
            }
          : section
      )
    }))
  }

  const removeLecture = (sectionIndex, lectureIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              lectures: section.lectures.filter((_, idx) => idx !== lectureIndex)
            }
          : section
      )
    }))
  }

  const updateLectureField = (sectionIndex, lectureIndex, field, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              lectures: section.lectures.map((lecture, idx) =>
                idx === lectureIndex ? { ...lecture, [field]: value } : lecture
              )
            }
          : section
      )
    }))
  }

  const handleLectureUpload = (sectionIndex, lectureIndex, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      updateLectureField(sectionIndex, lectureIndex, 'videoUrl', dataUrl)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const sections = formData.sections.map((section, sectionIndex) => ({
        ...section,
        order: section.order || sectionIndex + 1,
        lectures: section.lectures.map((lecture, lectureIndex) => ({
          title: lecture.title,
          videoUrl: lecture.videoUrl,
          duration: lecture.duration ? Number(lecture.duration) : 0,
          isPreview: lecture.isPreview || false,
          order: lecture.order || lectureIndex + 1
        }))
      }))

      const totalLectures = sections.reduce(
        (sum, section) => sum + section.lectures.length,
        0
      )

      const totalDuration = sections.reduce(
        (sum, section) =>
          sum + section.lectures.reduce((lectureSum, lecture) => lectureSum + (Number(lecture.duration) || 0), 0),
        0
      )

      const payload = {
        title: formData.title,
        subtitle: formData.subtitle,
        instructorName: formData.instructorName,
        instructorAvatar: formData.instructorAvatar,
        description: formData.description,
        thumbnail: formData.thumbnail,
        category: formData.category,
        level: formData.level,
        price: Number(formData.price),
        discountPrice: formData.discountPrice ? Number(formData.discountPrice) : undefined,
        trailer: formData.trailer,
        language: formData.language,
        requirements: formData.requirements
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        whatYouWillLearn: formData.whatYouWillLearn
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        tags: formData.tags
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        sections,
        totalLectures,
        totalDuration
      }

      await axios.put(`${API_URL}/admin/courses/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Course updated successfully!')
      navigate('/admin')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update course')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-primary-900">Edit Course</h1>
          <p className="mt-2 text-primary-600">Update the course details and save your changes.</p>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Title</span>
                <input
                  required
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Subtitle</span>
                <input
                  required
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
            </div>

            {user?.role === 'admin' && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-primary-700">Instructor Name</span>
                  <input
                    name="instructorName"
                    value={formData.instructorName}
                    onChange={handleChange}
                    placeholder="Hot Now Instructor"
                    className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-primary-700">Instructor Picture URL</span>
                  <input
                    name="instructorAvatar"
                    value={formData.instructorAvatar}
                    onChange={(e) => {
                      const nextAvatar = e.target.value
                      setFormData((prev) => ({ ...prev, instructorAvatar: nextAvatar }))
                      setInstructorAvatarPreview(nextAvatar)
                    }}
                    placeholder="https://example.com/instructor.jpg"
                    className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                  />
                </label>
              </div>
            )}

            {user?.role === 'admin' && (
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Upload Instructor Picture</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleInstructorAvatarChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
                {(instructorAvatarPreview || formData.instructorAvatar) && (
                  <img
                    src={instructorAvatarPreview || formData.instructorAvatar}
                    alt="Instructor preview"
                    className="mt-4 h-24 w-24 rounded-2xl object-cover border border-primary-200"
                  />
                )}
              </label>
            )}

            <label className="block">
              <span className="text-sm font-medium text-primary-700">Description</span>
              <textarea
                required
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
              />
            </label>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Course Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
                {thumbnailPreview && (
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail preview"
                    className="mt-4 h-40 w-full rounded-2xl object-cover border border-primary-200"
                  />
                )}
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Trailer URL</span>
                <input
                  name="trailer"
                  value={formData.trailer}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Category</span>
                <input
                  required
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Level</span>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Price</span>
                <input
                  required
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Discount Price</span>
                <input
                  type="number"
                  name="discountPrice"
                  value={formData.discountPrice}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Language</span>
                <input
                  name="language"
                  value={formData.language}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Tags</span>
                <input
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="comma separated"
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-primary-700">Requirements</span>
              <textarea
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                rows="3"
                placeholder="Separate items with commas"
                className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-primary-700">What You Will Learn</span>
              <textarea
                name="whatYouWillLearn"
                value={formData.whatYouWillLearn}
                onChange={handleChange}
                rows="3"
                placeholder="Separate items with commas"
                className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
              />
            </label>

            <div className="rounded-3xl bg-white p-6 shadow-sm border border-primary-200">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-primary-900">Course Playlist</h2>
                  <p className="text-sm text-primary-500">Add sections and lectures with YouTube links or direct video uploads.</p>
                </div>
                <button
                  type="button"
                  onClick={addSection}
                  className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  Add Section
                </button>
              </div>

              {formData.sections.map((section, sectionIndex) => (
                <div key={`section-${sectionIndex}`} className="mb-6 rounded-3xl bg-primary-50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <label className="flex-1">
                      <span className="text-sm font-medium text-primary-700">Section Title</span>
                      <input
                        name="title"
                        value={section.title}
                        onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
                        className="mt-2 w-full rounded-2xl border border-primary-200 bg-white px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                      />
                    </label>
                    {formData.sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSection(sectionIndex)}
                        className="rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-200"
                      >
                        Remove Section
                      </button>
                    )}
                  </div>

                  {section.lectures.map((lecture, lectureIndex) => (
                    <div key={`lecture-${sectionIndex}-${lectureIndex}`} className="mb-5 rounded-3xl bg-white p-5 border border-primary-200">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-sm font-medium text-primary-700">Lecture Title</span>
                          <input
                            value={lecture.title}
                            onChange={(e) => updateLectureField(sectionIndex, lectureIndex, 'title', e.target.value)}
                            className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                          />
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-primary-700">Duration (minutes)</span>
                          <input
                            type="number"
                            value={lecture.duration}
                            onChange={(e) => updateLectureField(sectionIndex, lectureIndex, 'duration', e.target.value)}
                            className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                          />
                        </label>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 mt-4">
                        <label className="block">
                          <span className="text-sm font-medium text-primary-700">YouTube / Video URL</span>
                          <input
                            value={lecture.videoUrl}
                            onChange={(e) => updateLectureField(sectionIndex, lectureIndex, 'videoUrl', e.target.value)}
                            placeholder="https://youtu.be/..."
                            className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                          />
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-primary-700">Upload Video</span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleLectureUpload(sectionIndex, lectureIndex, e.target.files?.[0])}
                            className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none"
                          />
                        </label>
                      </div>

                      {lecture.videoUrl && (
                        <p className="mt-3 text-sm text-primary-500">
                          {lecture.videoUrl.startsWith('data:video')
                            ? 'Uploaded video file selected.'
                            : 'Video link set.'}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3 mt-4">
                        <button
                          type="button"
                          onClick={() => addLecture(sectionIndex)}
                          className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                        >
                          Add Lecture
                        </button>
                        {section.lectures.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeLecture(sectionIndex, lectureIndex)}
                            className="rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-200"
                          >
                            Remove Lecture
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
