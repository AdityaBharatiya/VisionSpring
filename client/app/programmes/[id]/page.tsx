"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import * as d3 from "d3";
import {
  outreachAPI,
  userAPI,
  allotedStockAPI,
  stockAPI,
  insightsAPI,
} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar,
  MapPin,
  Users,
  FileText,
  ArrowLeft,
  Upload,
  BarChart3,
  TrendingUp,
  Package,
  Folder,
  Download,
  Trash2,
  FileSpreadsheet,
  FileImage,
  File,
  Lightbulb,
  Search,
} from "lucide-react";
import Link from "next/link";

interface OutreachProgram {
  _id: string;
  title: string;
  description: string;
  venue: string;
  employeeid: string;
  outreachLeadid: string;
  columns?: string[];
  createdAt: string;
  updatedAt: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  photo?: string;
}

interface Stock {
  _id: string;
  Name: string;
  count: number;
  cost_per_item: number;
}

interface AllotedStock {
  _id: string;
  stockId: string;
  outreachProgramId: string;
  alloted: number;
  used: number;
  damaged: number;
  stock?: Stock;
}

interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
  }[];
}

interface InsightData {
  summary?: string;
  trends?: string[];
  recommendations?: string[];
  charts?: ChartData;
  generated_at?: string;
  row_count?: number;
  insights?: Array<{
    title: string;
    detail: string;
  }>;
  [key: string]: unknown;
}

interface ProgramFile {
  _id: string;
  filename: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  uploadDate: string;
  uploadedBy: string;
  programId: string;
  description?: string;
}

export default function ProgramPage() {
  const { id } = useParams<{ id: string }>();
  const [program, setProgram] = useState<OutreachProgram | null>(null);
  const [employee, setEmployee] = useState<User | null>(null);
  const [outreachLead, setOutreachLead] = useState<User | null>(null);
  const [allotedStocks, setAllotedStocks] = useState<AllotedStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [insightData, setInsightData] = useState<InsightData | null>(null);
  const [uploading, setUploading] = useState(false);
  const [generatingInsights, setGeneratingInsights] = useState(false);
  const [programFiles, setProgramFiles] = useState<ProgramFile[]>([]);
  const [activeTab, setActiveTab] = useState<
    "overview" | "stocks" | "charts" | "insights" | "files"
  >("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [allStocks, setAllStocks] = useState<Stock[]>([]);
  const [allocatingStock, setAllocatingStock] = useState(false);
  const [selectedStockForAllocation, setSelectedStockForAllocation] =
    useState<Stock | null>(null);
  const [allocationQuantity, setAllocationQuantity] = useState(1);

  useEffect(() => {
    if (!id) return;

    const fetchProgramData = async () => {
      try {
        setLoading(true);
        const [programData, usersData, allotedStocksData, stocksData] =
          await Promise.all([
            outreachAPI.getById(id),
            userAPI.getAll(),
            allotedStockAPI.getAll(),
            stockAPI.getAll(),
          ]);

        setProgram(programData);

        // Populate user data
        if (programData.employeeid._id) {
          const employeeData = usersData.find(
            (user: User) => user._id === programData.employeeid._id
          );
          setEmployee(employeeData || null);
        }

        if (programData.outreachLeadid._id) {
          const leadData = usersData.find(
            (user: User) => user._id === programData.outreachLeadid._id
          );
          setOutreachLead(leadData || null);
        }

        // Filter alloted stocks for this program
        const programAllotedStocks = allotedStocksData.filter(
          (as: AllotedStock) => as.outreachProgramId === id
        );

        // Populate stock data for alloted stocks
        const stocksWithData = programAllotedStocks.map((as: AllotedStock) => ({
          ...as,
          stock: stocksData.find((stock: Stock) => stock._id === as.stockId),
        }));

        setAllotedStocks(stocksWithData);

        // Fetch program files
        await fetchProgramFiles();

        // Fetch all stocks for allocation
        await fetchAllStocks();
      } catch (error) {
        console.error("Error fetching program data:", error);
        setProgram(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProgramData();
  }, [id]);

  const fetchProgramFiles = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/files/program/${id}`
      );
      if (response.ok) {
        const files = await response.json();
        setProgramFiles(files);

        // Check if there are any CSV files and load the latest one for charts
        const csvFiles = files.filter(
          (file: ProgramFile) =>
            file.fileType === "text/csv" || file.originalName.endsWith(".csv")
        );

        if (csvFiles.length > 0 && !chartData) {
          // Load the most recent CSV file for charts
          const latestCsv = csvFiles[0]; // Already sorted by uploadDate desc
          await loadChartFromFile(latestCsv);
        }
      }
    } catch (error) {
      console.error("Error fetching program files:", error);
    }
  };

  const loadChartFromFile = async (file: ProgramFile) => {
    try {
      // Create a FormData object and send it directly to the chart endpoint
      const formData = new FormData();

      const response = await fetch(
        `http://localhost:5000/api/files/download/${file._id}`
      );

      if (response.ok) {
        const blob = await response.blob();
        formData.append("file", blob, file.originalName);

        const chartResponse = await fetch(
          "http://localhost:5000/api/get-chart/chart",
          {
            method: "POST",
            body: formData,
          }
        );

        if (chartResponse.ok) {
          const data = await chartResponse.json();
          setChartData(data);
        }
      }
    } catch (error) {
      console.error("Error loading chart from file:", error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleGenerateInsightsFromFile = async (file: ProgramFile) => {
    try {
      setGeneratingInsights(true);

      // Download the file content
      const response = await fetch(
        `http://localhost:5000/api/files/download/${file._id}`
      );

      if (!response.ok) {
        throw new Error("Failed to download file");
      }

      const blob = await response.blob();
      // Create file object from blob using Object.assign
      const fileObj = Object.assign(new Blob([blob], { type: file.fileType }), {
        name: file.originalName,
      }) as File;

      // Send to insights API
      const insightsResponse = await insightsAPI.generateInsights(fileObj);

      if (insightsResponse.ok) {
        const data = await insightsResponse.json();
        setInsightData(data);
      } else {
        const errorData = await insightsResponse.json();
        alert(
          `Failed to generate insights: ${errorData.error || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Error generating insights:", error);
      alert("Failed to generate insights. Please try again.");
    } finally {
      setGeneratingInsights(false);
    }
  };

  // Stock Allocation Functions
  const fetchAllStocks = async () => {
    try {
      const stocks = await stockAPI.getAll();
      setAllStocks(stocks);
    } catch (error) {
      console.error("Error fetching stocks:", error);
    }
  };

  const handleAllocateStock = async () => {
    if (!selectedStockForAllocation || !id) return;

    try {
      setAllocatingStock(true);

      // Check if stock is already allocated to this program
      const existingAllocation = allotedStocks.find(
        (as) => as.stockId === selectedStockForAllocation._id
      );

      if (existingAllocation) {
        // Update existing allocation
        await allotedStockAPI.update(existingAllocation._id, {
          alloted: existingAllocation.alloted + allocationQuantity,
        });
      } else {
        // Create new allocation
        await allotedStockAPI.create({
          stockId: selectedStockForAllocation._id,
          outreachProgramId: id,
          alloted: allocationQuantity,
          used: 0,
          damaged: 0,
        });
      }

      // Refresh data
      const [allotedStocksData, stocksData] = await Promise.all([
        allotedStockAPI.getAll(),
        stockAPI.getAll(),
      ]);

      // Filter alloted stocks for this program
      const programAllotedStocks = allotedStocksData.filter(
        (as: AllotedStock) => as.outreachProgramId === id
      );

      // Populate stock data for alloted stocks
      const stocksWithData = programAllotedStocks.map((as: AllotedStock) => ({
        ...as,
        stock: stocksData.find((stock: Stock) => stock._id === as.stockId),
      }));

      setAllotedStocks(stocksWithData);

      // Reset form
      setSelectedStockForAllocation(null);
      setAllocationQuantity(1);

      alert("Stock allocated successfully!");
    } catch (error) {
      console.error("Error allocating stock:", error);
      alert("Failed to allocate stock. Please try again.");
    } finally {
      setAllocatingStock(false);
    }
  };

  const handleUpdateAllocation = async (
    allotedStock: AllotedStock,
    field: "alloted" | "used" | "damaged",
    increment: boolean
  ) => {
    try {
      const currentValue = allotedStock[field];
      const newValue = increment
        ? currentValue + 1
        : Math.max(0, currentValue - 1);

      await allotedStockAPI.update(allotedStock._id, {
        [field]: newValue,
      });

      // Refresh data
      const [allotedStocksData, stocksData] = await Promise.all([
        allotedStockAPI.getAll(),
        stockAPI.getAll(),
      ]);

      // Filter alloted stocks for this program
      const programAllotedStocks = allotedStocksData.filter(
        (as: AllotedStock) => as.outreachProgramId === id
      );

      // Populate stock data for alloted stocks
      const stocksWithData = programAllotedStocks.map((as: AllotedStock) => ({
        ...as,
        stock: stocksData.find((stock: Stock) => stock._id === as.stockId),
      }));

      setAllotedStocks(stocksWithData);
    } catch (error) {
      console.error("Error updating allocation:", error);
      alert("Failed to update allocation. Please try again.");
    }
  };

  const handleRemoveAllocation = async (allotedStock: AllotedStock) => {
    if (!confirm("Are you sure you want to remove this stock allocation?"))
      return;

    try {
      await allotedStockAPI.delete(allotedStock._id);

      // Refresh data
      const [allotedStocksData, stocksData] = await Promise.all([
        allotedStockAPI.getAll(),
        stockAPI.getAll(),
      ]);

      // Filter alloted stocks for this program
      const programAllotedStocks = allotedStocksData.filter(
        (as: AllotedStock) => as.outreachProgramId === id
      );

      // Populate stock data for alloted stocks
      const stocksWithData = programAllotedStocks.map((as: AllotedStock) => ({
        ...as,
        stock: stocksData.find((stock: Stock) => stock._id === as.stockId),
      }));

      setAllotedStocks(stocksWithData);
      alert("Stock allocation removed successfully!");
    } catch (error) {
      console.error("Error removing allocation:", error);
      alert("Failed to remove allocation. Please try again.");
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploading(true);

      // Upload file to program files
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("programId", id);
      formData.append("description", `Uploaded for ${program?.title}`);

      const uploadResponse = await fetch(
        `http://localhost:5000/api/files/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (uploadResponse.ok) {
        // Refresh file list
        await fetchProgramFiles();
        alert("File uploaded successfully!");
        setSelectedFile(null);
      } else {
        alert("Upload failed. Please try again.");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileDelete = async (fileId: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/files/${fileId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        await fetchProgramFiles();
        alert("File deleted successfully!");
      } else {
        alert("Failed to delete file.");
      }
    } catch (error) {
      console.error("Error deleting file:", error);
      alert("Failed to delete file.");
    }
  };

  const handleFileDownload = async (file: ProgramFile) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/files/download/${file._id}`
      );
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.originalName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Error downloading file:", error);
      alert("Failed to download file.");
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes("csv") || fileType.includes("spreadsheet")) {
      return <FileSpreadsheet className="h-6 w-6 text-green-500" />;
    } else if (fileType.includes("image")) {
      return <FileImage className="h-6 w-6 text-blue-500" />;
    } else {
      return <File className="h-6 w-6 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const calculateStockUtilization = () => {
    if (allotedStocks.length === 0) return 0;
    const totalAlloted = allotedStocks.reduce((sum, as) => sum + as.alloted, 0);
    const totalUsed = allotedStocks.reduce((sum, as) => sum + as.used, 0);
    return totalAlloted > 0 ? Math.round((totalUsed / totalAlloted) * 100) : 0;
  };

  const calculateTotalValue = () => {
    return allotedStocks.reduce((sum, as) => {
      const stockValue = as.stock ? as.stock.cost_per_item * as.alloted : 0;
      return sum + stockValue;
    }, 0);
  };

  // D3.js Chart Components
  const BarChart = ({
    data,
    width = 600,
    height = 400,
    title,
  }: {
    data: { label: string; value: number }[];
    width?: number;
    height?: number;
    title: string;
  }) => {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
      if (!data || data.length === 0 || !svgRef.current) return;

      // Clear previous chart
      d3.select(svgRef.current).selectAll("*").remove();

      const margin = { top: 20, right: 30, bottom: 90, left: 60 };
      const chartWidth = width - margin.left - margin.right;
      const chartHeight = height - margin.top - margin.bottom;

      const svg = d3
        .select(svgRef.current)
        .attr("width", width)
        .attr("height", height)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

      // X scale
      const x = d3
        .scaleBand()
        .range([0, chartWidth])
        .domain(data.map((d) => d.label))
        .padding(0.2);

      // Y scale
      const y = d3
        .scaleLinear()
        .domain([0, d3.max(data, (d) => d.value) || 0])
        .range([chartHeight, 0]);

      // Add X axis
      svg
        .append("g")
        .attr("transform", `translate(0,${chartHeight})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "translate(-10,0)rotate(-45)")
        .style("text-anchor", "end")
        .style("font-size", "12px");

      // Add Y axis
      svg.append("g").call(d3.axisLeft(y)).style("font-size", "12px");

      // Add bars
      svg
        .selectAll("rect")
        .data(data)
        .enter()
        .append("rect")
        .attr("x", (d) => x(d.label) || 0)
        .attr("y", (d) => y(d.value))
        .attr("width", x.bandwidth())
        .attr("height", (d) => chartHeight - y(d.value))
        .attr("fill", "#3b82f6")
        .attr("opacity", 0.8)
        .on("mouseover", function (event, d) {
          d3.select(this).attr("opacity", 1);
          svg
            .append("text")
            .attr("class", "tooltip")
            .attr("x", (x(d.label) || 0) + x.bandwidth() / 2)
            .attr("y", y(d.value) - 10)
            .attr("text-anchor", "middle")
            .attr("fill", "#1f2937")
            .attr("font-weight", "bold")
            .text(d.value);
        })
        .on("mouseout", function () {
          d3.select(this).attr("opacity", 0.8);
          svg.selectAll(".tooltip").remove();
        });

      // Add title
      svg
        .append("text")
        .attr("x", chartWidth / 2)
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .style("font-weight", "bold")
        .text(title);
    }, [data, width, height, title]);

    return <svg ref={svgRef}></svg>;
  };

  const PieChart = ({
    data,
    width = 400,
    height = 400,
    title,
  }: {
    data: { label: string; value: number }[];
    width?: number;
    height?: number;
    title: string;
  }) => {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
      if (!data || data.length === 0 || !svgRef.current) return;

      // Clear previous chart
      d3.select(svgRef.current).selectAll("*").remove();

      const radius = Math.min(width, height) / 2 - 40;
      const color = d3.scaleOrdinal(d3.schemeCategory10);

      const svg = d3
        .select(svgRef.current)
        .attr("width", width)
        .attr("height", height)
        .append("g")
        .attr("transform", `translate(${width / 2},${height / 2})`);

      const pie = d3
        .pie<{ label: string; value: number }>()
        .value((d) => d.value);

      const arc = d3
        .arc<d3.PieArcDatum<{ label: string; value: number }>>()
        .innerRadius(0)
        .outerRadius(radius);

      const arcs = svg.selectAll("arc").data(pie(data)).enter().append("g");

      arcs
        .append("path")
        .attr("d", arc)
        .attr("fill", (d, i) => color(i.toString()))
        .attr("opacity", 0.8)
        .on("mouseover", function (event, d) {
          d3.select(this).attr("opacity", 1);
          svg
            .append("text")
            .attr("class", "tooltip")
            .attr("x", 0)
            .attr("y", -radius - 20)
            .attr("text-anchor", "middle")
            .attr("fill", "#1f2937")
            .attr("font-weight", "bold")
            .text(`${d.data.label}: ${d.data.value}`);
        })
        .on("mouseout", function () {
          d3.select(this).attr("opacity", 0.8);
          svg.selectAll(".tooltip").remove();
        });

      // Add labels
      arcs
        .append("text")
        .attr("transform", (d) => `translate(${arc.centroid(d)})`)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("fill", "white")
        .attr("font-weight", "bold")
        .text((d) => (d.data.value > 5 ? d.data.label : ""));

      // Add title
      svg
        .append("text")
        .attr("x", 0)
        .attr("y", -radius - 10)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .style("font-weight", "bold")
        .text(title);
    }, [data, width, height, title]);

    return <svg ref={svgRef}></svg>;
  };

  const LineChart = ({
    data,
    width = 600,
    height = 400,
    title,
  }: {
    data: { label: string; value: number }[];
    width?: number;
    height?: number;
    title: string;
  }) => {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
      if (!data || data.length === 0 || !svgRef.current) return;

      // Clear previous chart
      d3.select(svgRef.current).selectAll("*").remove();

      const margin = { top: 20, right: 30, bottom: 90, left: 60 };
      const chartWidth = width - margin.left - margin.right;
      const chartHeight = height - margin.top - margin.bottom;

      const svg = d3
        .select(svgRef.current)
        .attr("width", width)
        .attr("height", height)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

      // X scale
      const x = d3
        .scaleBand()
        .range([0, chartWidth])
        .domain(data.map((d) => d.label))
        .padding(0.1);

      // Y scale
      const y = d3
        .scaleLinear()
        .domain([0, d3.max(data, (d) => d.value) || 0])
        .range([chartHeight, 0]);

      // Line generator
      const line = d3
        .line<{ label: string; value: number }>()
        .x((d) => (x(d.label) || 0) + x.bandwidth() / 2)
        .y((d) => y(d.value))
        .curve(d3.curveMonotoneX);

      // Add X axis
      svg
        .append("g")
        .attr("transform", `translate(0,${chartHeight})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "translate(-10,0)rotate(-45)")
        .style("text-anchor", "end")
        .style("font-size", "12px");

      // Add Y axis
      svg.append("g").call(d3.axisLeft(y)).style("font-size", "12px");

      // Add line
      svg
        .append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#3b82f6")
        .attr("stroke-width", 3)
        .attr("d", line);

      // Add dots
      svg
        .selectAll("circle")
        .data(data)
        .enter()
        .append("circle")
        .attr("cx", (d) => (x(d.label) || 0) + x.bandwidth() / 2)
        .attr("cy", (d) => y(d.value))
        .attr("r", 5)
        .attr("fill", "#3b82f6")
        .on("mouseover", function (event, d) {
          d3.select(this).attr("r", 8);
          svg
            .append("text")
            .attr("class", "tooltip")
            .attr("x", (x(d.label) || 0) + x.bandwidth() / 2)
            .attr("y", y(d.value) - 15)
            .attr("text-anchor", "middle")
            .attr("fill", "#1f2937")
            .attr("font-weight", "bold")
            .text(d.value);
        })
        .on("mouseout", function () {
          d3.select(this).attr("r", 5);
          svg.selectAll(".tooltip").remove();
        });

      // Add title
      svg
        .append("text")
        .attr("x", chartWidth / 2)
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .style("font-weight", "bold")
        .text(title);
    }, [data, width, height, title]);

    return <svg ref={svgRef}></svg>;
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-lg">Loading program details...</div>
        </div>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-red-500 mb-4">
              Program Not Found
            </h2>
            <p className="text-muted-foreground mb-4">
              The requested program could not be found.
            </p>
            <Link href="/programmes">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Programs
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/programmes">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Programs
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{program.title}</h1>
          <p className="text-muted-foreground">Program Details & Analytics</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg">
        <Button
          variant={activeTab === "overview" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </Button>
        <Button
          variant={activeTab === "stocks" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("stocks")}
        >
          <Package className="h-4 w-4 mr-2" />
          Stocks
        </Button>
        <Button
          variant={activeTab === "charts" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("charts")}
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Charts
        </Button>
        <Button
          variant={activeTab === "insights" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("insights")}
        >
          <FileText className="h-4 w-4 mr-2" />
          Insights
        </Button>
        <Button
          variant={activeTab === "files" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("files")}
        >
          <Folder className="h-4 w-4 mr-2" />
          Files
        </Button>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Program Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Program Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">{program.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Venue:</span>
                  <span>{program.venue}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Created:</span>
                  <span>
                    {new Date(program.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {program.columns && program.columns.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Program Columns</h3>
                    <div className="flex flex-wrap gap-2">
                      {program.columns.map((column, index) => (
                        <Badge key={index} variant="secondary">
                          {column}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Package className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-2xl font-bold">
                        {allotedStocks.length}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Alloted Stocks
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-8 w-8 text-green-500" />
                    <div>
                      <p className="text-2xl font-bold">
                        {calculateStockUtilization()}%
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Utilization
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-8 w-8 text-purple-500" />
                    <div>
                      <p className="text-2xl font-bold">
                        ${calculateTotalValue()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Total Value
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Team Information */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Members
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Assigned Employee</h3>
                  {employee ? (
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{employee.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {employee.email}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {employee.role}
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Employee not found</p>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Outreach Lead</h3>
                  {outreachLead ? (
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{outreachLead.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {outreachLead.email}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {outreachLead.role}
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      Outreach lead not found
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "stocks" && (
        <div className="space-y-6">
          {/* Stock Allocation Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Allocate New Stocks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">
                    Available Stocks
                  </h4>
                  <p className="text-sm text-blue-700">
                    Select a stock from the list below to allocate to this
                    program.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allStocks.map((stock) => (
                    <Card
                      key={stock._id}
                      className={`p-4 cursor-pointer transition-all ${
                        selectedStockForAllocation?._id === stock._id
                          ? "ring-2 ring-blue-500 bg-blue-50"
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => setSelectedStockForAllocation(stock)}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{stock.Name}</h3>
                          <Badge variant="outline">
                            ${stock.cost_per_item}
                          </Badge>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Available:</span>
                            <span className="font-medium text-green-600">
                              {stock.count}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Cost per item:</span>
                            <span className="font-medium">
                              ${stock.cost_per_item}
                            </span>
                          </div>
                        </div>

                        {selectedStockForAllocation?._id === stock._id && (
                          <div className="space-y-3 pt-3 border-t">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">
                                Quantity:
                              </span>
                              <div className="flex items-center space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAllocationQuantity(
                                      Math.max(1, allocationQuantity - 1)
                                    );
                                  }}
                                >
                                  -
                                </Button>
                                <span className="w-8 text-center font-medium">
                                  {allocationQuantity}
                                </span>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAllocationQuantity(
                                      Math.min(
                                        stock.count,
                                        allocationQuantity + 1
                                      )
                                    );
                                  }}
                                >
                                  +
                                </Button>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              className="w-full"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAllocateStock();
                              }}
                              disabled={allocatingStock}
                            >
                              {allocatingStock ? (
                                <>
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1"></div>
                                  Allocating...
                                </>
                              ) : (
                                <>
                                  <Package className="h-3 w-3 mr-1" />
                                  Allocate Stock
                                </>
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>

                {allStocks.length === 0 && (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground">
                      No stocks available
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      No stocks are currently available for allocation.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Allocated Stocks Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Allocated Stocks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allotedStocks.map((allotedStock) => (
                  <Card key={allotedStock._id} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">
                          {allotedStock.stock?.Name || "Unknown Stock"}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">
                            ${allotedStock.stock?.cost_per_item || 0}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRemoveAllocation(allotedStock)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Allocated:</span>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleUpdateAllocation(
                                  allotedStock,
                                  "alloted",
                                  false
                                )
                              }
                              disabled={allotedStock.alloted <= 0}
                            >
                              -
                            </Button>
                            <span className="font-medium w-8 text-center">
                              {allotedStock.alloted}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleUpdateAllocation(
                                  allotedStock,
                                  "alloted",
                                  true
                                )
                              }
                            >
                              +
                            </Button>
                          </div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Used:</span>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleUpdateAllocation(
                                  allotedStock,
                                  "used",
                                  false
                                )
                              }
                              disabled={allotedStock.used <= 0}
                            >
                              -
                            </Button>
                            <span className="font-medium text-green-600 w-8 text-center">
                              {allotedStock.used}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleUpdateAllocation(
                                  allotedStock,
                                  "used",
                                  true
                                )
                              }
                              disabled={
                                allotedStock.used >= allotedStock.alloted
                              }
                            >
                              +
                            </Button>
                          </div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Damaged:</span>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleUpdateAllocation(
                                  allotedStock,
                                  "damaged",
                                  false
                                )
                              }
                              disabled={allotedStock.damaged <= 0}
                            >
                              -
                            </Button>
                            <span className="font-medium text-red-600 w-8 text-center">
                              {allotedStock.damaged}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleUpdateAllocation(
                                  allotedStock,
                                  "damaged",
                                  true
                                )
                              }
                              disabled={
                                allotedStock.damaged >= allotedStock.alloted
                              }
                            >
                              +
                            </Button>
                          </div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Remaining:</span>
                          <span className="font-medium text-blue-600">
                            {allotedStock.alloted -
                              allotedStock.used -
                              allotedStock.damaged}
                          </span>
                        </div>
                      </div>

                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{
                            width: `${
                              (allotedStock.used / allotedStock.alloted) * 100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {allotedStocks.length === 0 && (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground">
                    No stocks allocated
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    This program has no stocks allocated yet. Use the section
                    above to allocate stocks.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "charts" && (
        <div className="space-y-6">
          {/* Load Files Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Load Data for Charts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Available CSV Files */}
              {programFiles.filter(
                (file: ProgramFile) =>
                  file.fileType === "text/csv" ||
                  file.originalName.endsWith(".csv")
              ).length > 0 ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">
                      Available CSV Files
                    </h4>
                    <p className="text-sm text-blue-700">
                      Select a CSV file to load and generate interactive D3.js
                      charts from the data.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {programFiles
                      .filter(
                        (file: ProgramFile) =>
                          file.fileType === "text/csv" ||
                          file.originalName.endsWith(".csv")
                      )
                      .map((file: ProgramFile) => (
                        <div
                          key={file._id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            <FileSpreadsheet className="h-5 w-5 text-green-500" />
                            <div>
                              <p className="font-medium text-sm">
                                {file.originalName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(file.uploadDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => loadChartFromFile(file)}
                          >
                            Load Charts
                          </Button>
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground">
                    No CSV files available
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Upload CSV files in the Files tab to generate interactive
                    D3.js charts and analytics.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Charts Display */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Interactive Data Visualization
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chartData ? (
                <div className="space-y-8">
                  {/* Bar Chart */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">
                      Stock Count Analysis
                    </h3>
                    <div className="flex justify-center">
                      <BarChart
                        data={chartData.labels.map((label, index) => ({
                          label,
                          value: chartData.datasets[0]?.data[index] || 0,
                        }))}
                        title="Stock Count by Category"
                      />
                    </div>
                  </div>

                  {/* Pie Chart */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">
                      Stock Distribution
                    </h3>
                    <div className="flex justify-center">
                      <PieChart
                        data={chartData.labels.map((label, index) => ({
                          label,
                          value: chartData.datasets[0]?.data[index] || 0,
                        }))}
                        title="Stock Distribution"
                      />
                    </div>
                  </div>

                  {/* Line Chart */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Stock Trends</h3>
                    <div className="flex justify-center">
                      <LineChart
                        data={chartData.labels.map((label, index) => ({
                          label,
                          value: chartData.datasets[0]?.data[index] || 0,
                        }))}
                        title="Stock Count Trends"
                      />
                    </div>
                  </div>

                  {/* Value Chart */}
                  {chartData.datasets[1] && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">
                        Total Value Analysis
                      </h3>
                      <div className="flex justify-center">
                        <BarChart
                          data={chartData.labels.map((label, index) => ({
                            label,
                            value: chartData.datasets[1]?.data[index] || 0,
                          }))}
                          title="Total Value by Category"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground">
                    No chart data available
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Load a CSV file to generate interactive D3.js charts and
                    visualizations.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "insights" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Program Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Available CSV Files for Insights */}
                {programFiles.filter(
                  (file: ProgramFile) =>
                    file.fileType === "text/csv" ||
                    file.originalName.endsWith(".csv")
                ).length > 0 ? (
                  <div className="space-y-4">
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-purple-800 mb-2">
                        Generate Insights from CSV Files
                      </h4>
                      <p className="text-sm text-purple-700">
                        Select a CSV file to generate AI-powered insights and
                        analysis.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {programFiles
                        .filter(
                          (file: ProgramFile) =>
                            file.fileType === "text/csv" ||
                            file.originalName.endsWith(".csv")
                        )
                        .map((file: ProgramFile) => (
                          <div
                            key={file._id}
                            className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center space-x-3">
                              <FileSpreadsheet className="h-5 w-5 text-purple-500" />
                              <div>
                                <p className="font-medium text-sm">
                                  {file.originalName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(
                                    file.uploadDate
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleGenerateInsightsFromFile(file)
                              }
                              disabled={generatingInsights}
                            >
                              {generatingInsights ? (
                                <>
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current mr-1"></div>
                                  Generating...
                                </>
                              ) : (
                                <>
                                  <FileText className="h-3 w-3 mr-1" />
                                  Generate Insights
                                </>
                              )}
                            </Button>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground">
                      No CSV files available
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Upload CSV files in the Files tab to generate insights and
                      analysis.
                    </p>
                  </div>
                )}

                {insightData && (
                  <div className="space-y-6">
                    {/* Header with generation info */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-xl font-bold text-blue-900">
                          Program Insights
                        </h4>
                        <div className="text-sm text-blue-600">
                          Generated:{" "}
                          {insightData.generated_at
                            ? new Date(
                                insightData.generated_at
                              ).toLocaleString()
                            : "Recently"}
                        </div>
                      </div>
                      {insightData.row_count && (
                        <p className="text-blue-700">
                          <strong>Data Points Analyzed:</strong>{" "}
                          {insightData.row_count.toLocaleString()} records
                        </p>
                      )}
                    </div>

                    {/* Insights Grid */}
                    {insightData.insights &&
                      Array.isArray(insightData.insights) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {insightData.insights.map((insight, index) => (
                            <Card
                              key={index}
                              className="hover:shadow-md transition-shadow"
                            >
                              <CardHeader className="pb-3">
                                <CardTitle className="text-lg flex items-center gap-2">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  {insight.title}
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="text-sm text-gray-700 leading-relaxed">
                                  {insight.detail}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}

                    {/* Summary Section */}
                    {insightData.summary && (
                      <Card className="bg-green-50 border-green-200">
                        <CardHeader>
                          <CardTitle className="text-green-800 flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Executive Summary
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-green-700 leading-relaxed">
                            {insightData.summary}
                          </p>
                        </CardContent>
                      </Card>
                    )}

                    {/* Trends Section */}
                    {insightData.trends && insightData.trends.length > 0 && (
                      <Card className="bg-blue-50 border-blue-200">
                        <CardHeader>
                          <CardTitle className="text-blue-800 flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Key Trends
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {insightData.trends.map((trend, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-2"
                              >
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span className="text-blue-700">{trend}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}

                    {/* Recommendations Section */}
                    {insightData.recommendations &&
                      insightData.recommendations.length > 0 && (
                        <Card className="bg-purple-50 border-purple-200">
                          <CardHeader>
                            <CardTitle className="text-purple-800 flex items-center gap-2">
                              <Lightbulb className="h-5 w-5" />
                              Recommendations
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ul className="space-y-2">
                              {insightData.recommendations.map(
                                (recommendation, index) => (
                                  <li
                                    key={index}
                                    className="flex items-start gap-2"
                                  >
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                                    <span className="text-purple-700">
                                      {recommendation}
                                    </span>
                                  </li>
                                )
                              )}
                            </ul>
                          </CardContent>
                        </Card>
                      )}

                    {/* Charts Section */}
                    {insightData.charts &&
                      insightData.charts.labels &&
                      insightData.charts.datasets && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <BarChart3 className="h-5 w-5" />
                              Data Visualizations
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {insightData.charts.labels.map((label, index) => {
                                const dataValue =
                                  insightData.charts?.datasets?.[0]?.data?.[
                                    index
                                  ] || 0;
                                const maxValue = Math.max(
                                  ...(insightData.charts?.datasets?.[0]
                                    ?.data || [1])
                                );
                                return (
                                  <div
                                    key={index}
                                    className="flex items-center space-x-4 p-4 border rounded-lg bg-gray-50"
                                  >
                                    <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                                    <div className="flex-1">
                                      <p className="font-medium text-gray-900">
                                        {label}
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        Count: {dataValue}
                                      </p>
                                    </div>
                                    <div className="w-20 bg-gray-200 rounded-full h-2">
                                      <div
                                        className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                                        style={{
                                          width: `${
                                            (dataValue / maxValue) * 100
                                          }%`,
                                        }}
                                      ></div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      )}
                  </div>
                )}

                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-yellow-800 mb-2">
                    Insights Requirements
                  </h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• File must be in CSV format</li>
                    <li>• Should contain program data with relevant columns</li>
                    <li>• AI will analyze patterns and generate insights</li>
                    <li>
                      • Insights include trends, recommendations, and
                      visualizations
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "files" && (
        <div className="space-y-6">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Files
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    Upload Program Files
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload files related to this program (CSV, Excel, Images,
                    Documents).
                  </p>

                  <div className="space-y-4">
                    <Input
                      type="file"
                      onChange={handleFileSelect}
                      className="max-w-sm mx-auto"
                    />

                    {selectedFile && (
                      <div className="flex items-center justify-center space-x-2">
                        <FileText className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-600">
                          {selectedFile.name}
                        </span>
                      </div>
                    )}

                    <Button
                      onClick={handleUpload}
                      disabled={!selectedFile || uploading}
                      className="w-full max-w-sm"
                    >
                      {uploading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Upload File
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Files List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Folder className="h-5 w-5" />
                Program Files ({programFiles.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-4">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search files..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="max-w-sm"
                />
              </div>
              {programFiles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {programFiles
                    .filter((file) =>
                      file.originalName.toLowerCase().includes(searchQuery)
                    )
                    .map((file) => (
                      <Card key={file._id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              {getFileIcon(file.fileType)}
                              <div>
                                <h3 className="font-semibold text-sm truncate max-w-[150px]">
                                  {file.originalName}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                  {formatFileSize(file.fileSize)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-xs">
                              <span>Type:</span>
                              <span className="font-medium">
                                {file.fileType}
                              </span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span>Uploaded:</span>
                              <span className="font-medium">
                                {new Date(file.uploadDate).toLocaleDateString()}
                              </span>
                            </div>
                            {file.description && (
                              <div className="text-xs text-muted-foreground">
                                {file.description}
                              </div>
                            )}
                          </div>

                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleFileDownload(file)}
                              className="flex-1"
                            >
                              <Download className="h-3 w-3 mr-1" />
                              Download
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleFileDelete(file._id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground">
                    No files uploaded
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Upload files to see them here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
