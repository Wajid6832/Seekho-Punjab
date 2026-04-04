export default function About() {
  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-white p-10 shadow-xl">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex rounded-full bg-primary-100 px-4 py-1 text-sm font-semibold text-primary-700">About Seekho Punjab</span>
              <h1 className="mt-6 text-4xl font-bold text-primary-900 sm:text-5xl">Empowering learners across Punjab.</h1>
              <p className="mt-6 text-lg leading-8 text-primary-600">
                Seekho Punjab is an online learning platform built to connect students with talented local instructors, practical courses, and a supportive learning community.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-primary-100 bg-primary-50 p-6">
                  <h2 className="text-xl font-semibold text-primary-900">Mission</h2>
                  <p className="mt-3 text-primary-600">To make education accessible, affordable, and culturally relevant for every learner in Punjab.</p>
                </div>
                <div className="rounded-3xl border border-primary-100 bg-primary-50 p-6">
                  <h2 className="text-xl font-semibold text-primary-900">Vision</h2>
                  <p className="mt-3 text-primary-600">A thriving online academy where ambition meets opportunity and every learner succeeds.</p>
                </div>
              </div>
            </div>
            <div className="overflow-hidden rounded-3xl bg-primary-100 p-8">
              <div className="space-y-6">
                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <h3 className="text-xl font-semibold text-primary-900">What we offer</h3>
                  <p className="mt-3 text-primary-600">Hands-on courses, real instructors, and a practical curriculum tailored for today's learners.</p>
                </div>
                <div className="rounded-3xl bg-white p-6 shadow-lg">
                  <h3 className="text-xl font-semibold text-primary-900">Who we serve</h3>
                  <p className="mt-3 text-primary-600">Students, professionals, and local creators who want to build new skills and grow their careers.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14 grid gap-10 lg:grid-cols-3">
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="text-xl font-semibold text-primary-900">Local Experts</h3>
            <p className="mt-4 text-primary-600">Learn from expert instructors who understand the region and deliver practical course content.</p>
          </div>
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="text-xl font-semibold text-primary-900">Interactive Learning</h3>
            <p className="mt-4 text-primary-600">Our platform combines videos, quizzes, and real-world exercises for better retention.</p>
          </div>
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="text-xl font-semibold text-primary-900">Career Focused</h3>
            <p className="mt-4 text-primary-600">Courses are designed to help you launch new skills and grow professionally.</p>
          </div>
        </section>
      </div>
    </div>
  )
}
