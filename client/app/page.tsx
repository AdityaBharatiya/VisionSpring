"use client";

import * as React from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Users,
  TrendingUp,
  Package,
  FileText,
} from "lucide-react";
import Footer from "@/components/footer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { userAPI, stockAPI, requestAPI, outreachAPI } from "@/lib/api";

type UserRole = "Admin" | "Donor" | "Employee";

const carouselImages = [
  {
    id: 1,
    src: "/pic1.png",
    alt: "Eye care and vision health",
    title: "See Well Do Well",
    subtitle: "Empowering communities through better vision",
  },
  {
    id: 2,
    src: "/pic2.png",
    alt: "Community outreach and eye care",
    title: "See Well Do Well",
    subtitle: "Building brighter futures through community care",
  },
];

export default function Home() {
  const [currentRole] = React.useState<UserRole>("Admin");
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [stats, setStats] = React.useState({
    totalUsers: 0,
    totalStocks: 0,
    totalRequests: 0,
    totalPrograms: 0,
    pendingRequests: 0,
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [users, stocks, requests, programs] = await Promise.all([
        userAPI.getAll(),
        stockAPI.getAll(),
        requestAPI.getAll(),
        outreachAPI.getAll(),
      ]);

      const pendingRequests = requests.filter(
        (req: any) => req.status === "pending"
      ).length;

      setStats({
        totalUsers: users.length,
        totalStocks: stocks.length,
        totalRequests: requests.length,
        totalPrograms: programs.length,
        pendingRequests,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = React.useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  React.useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const roleDescriptions = {
    Admin:
      "Full access to all features including stocks management and user requests.",
    Donor:
      "Access to donation tracking, outreach programs, and request monitoring.",
    Employee: "Basic access to home, dashboard, and outreach program features.",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Carousel */}
      <section className="relative h-[600px] overflow-hidden">
        <div className="embla" ref={emblaRef}>
          <div className="embla__container flex">
            {carouselImages.map((image) => (
              <div
                key={image.id}
                className="embla__slide flex-[0_0_100%] relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30 z-10"></div>
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-[600px] object-cover"
                />
                <div className="absolute inset-0 z-20 flex items-center justify-center">
                  <div className="text-center text-white max-w-4xl mx-auto px-6">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                      {image.title}
                    </h1>
                    <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-2xl mx-auto">
                      {image.subtitle}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button
                        size="lg"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
                      >
                        Get Started
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        className="border-white text-blue-200 hover:bg-white hover:text-blue-900 px-8 py-3"
                      >
                        Learn More
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Navigation */}
        <Button
          variant="outline"
          size="icon"
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 bg-white/20 hover:bg-white/30 border-white/30 text-white"
          onClick={scrollPrev}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 bg-white/20 hover:bg-white/30 border-white/30 text-white"
          onClick={scrollNext}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>

        {/* Carousel Indicators */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 flex space-x-2">
          {carouselImages.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === selectedIndex ? "bg-white" : "bg-white/50"
              }`}
              onClick={() => scrollTo(index)}
            />
          ))}
        </div>
      </section>

      {/* Stats Section */}
      {!loading && (
        <section className="py-16 bg-blue-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
                Our Impact
              </h2>
              <p className="text-xl text-blue-700 max-w-3xl mx-auto">
                VisionSpring's comprehensive dashboard shows our commitment to
                community health and vision care.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
              <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-blue-900 mb-2">
                    {stats.totalUsers}
                  </h3>
                  <p className="text-blue-700 font-medium">Registered Users</p>
                </CardContent>
              </Card>

              <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-green-900 mb-2">
                    {stats.totalStocks}
                  </h3>
                  <p className="text-green-700 font-medium">Stock Items</p>
                </CardContent>
              </Card>

              <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-8 w-8 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-purple-900 mb-2">
                    {stats.totalRequests}
                  </h3>
                  <p className="text-purple-700 font-medium">Total Requests</p>
                </CardContent>
              </Card>

              <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="h-8 w-8 text-orange-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-orange-900 mb-2">
                    {stats.totalPrograms}
                  </h3>
                  <p className="text-orange-700 font-medium">
                    Outreach Programs
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Eye className="h-8 w-8 text-red-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-red-900 mb-2">
                    {stats.pendingRequests}
                  </h3>
                  <p className="text-red-700 font-medium">Pending Requests</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
              Our Mission
            </h2>
            <p className="text-xl text-blue-700 max-w-3xl mx-auto">
              VisionSpring is dedicated to providing quality eye care and vision
              solutions to communities in need.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Eye className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Vision Care</h3>
                <p className="text-blue-700">
                  Professional eye care services and vision correction for all
                  ages.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Community Health</h3>
                <p className="text-blue-700">
                  Comprehensive health programs focused on community well-being.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow bg-white">
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  Outreach Programs
                </h3>
                <p className="text-blue-700">
                  Educational initiatives and awareness campaigns for better
                  vision health.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
