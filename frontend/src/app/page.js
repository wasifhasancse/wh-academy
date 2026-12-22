import { GetTrendingCoursesAction } from "@/lib/Action/CrudAction";
import HeroSection from "@/components/Home/HeroSection";
import HighlightsMarquee from "@/components/Home/HighlightsMarquee";
import FeaturedCourses from "@/components/Home/FeaturedCourses";
import HowItWorks from "@/components/Home/HowItWorks";
import FaqSection from "@/components/Home/FaqSection";
import CtaBanner from "@/components/Home/CtaBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { courses = [] } = await GetTrendingCoursesAction();
  const totalLessons = courses.reduce(
    (sum, course) => sum + Number(course.lectureCount || 0),
    0,
  );

  return (
    <div className="bg-white">
      <HeroSection
        courseCount={courses.length}
        featuredCourse={courses[0] || null}
      />
      <HighlightsMarquee />
      <FeaturedCourses courses={courses} />
      <HowItWorks totalCourses={courses.length} totalLessons={totalLessons} />
      <FaqSection />
      <CtaBanner />
    </div>
  );
}
