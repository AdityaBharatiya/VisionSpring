"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  TrendingUp,
  AlertTriangle,
  Save,
  X,
} from "lucide-react";
import { stockAPI } from "@/lib/api";

interface Stock {
  _id: string;
  Name: string;
  count: number;
  cost_per_item: number;
  createdAt: string;
  updatedAt: string;
}

export default function Inventory() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [filteredStocks, setFilteredStocks] = useState<Stock[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [newStock, setNewStock] = useState({
    Name: "",
    count: 0,
    cost_per_item: 0,
  });
  const [editStock, setEditStock] = useState({
    Name: "",
    count: 0,
    cost_per_item: 0,
  });

  useEffect(() => {
    fetchStocks();
  }, []);

  useEffect(() => {
    const filtered = stocks.filter((stock) =>
      stock.Name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStocks(filtered);
  }, [searchTerm, stocks]);

  const fetchStocks = async () => {
    try {
      setLoading(true);
      const data = await stockAPI.getAll();
      setStocks(data);
      setFilteredStocks(data);
    } catch (error) {
      console.error("Error fetching stocks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStock = async () => {
    try {
      await stockAPI.create(newStock);
      setNewStock({ Name: "", count: 0, cost_per_item: 0 });
      setShowAddForm(false);
      fetchStocks();
    } catch (error) {
      console.error("Error adding stock:", error);
    }
  };

  const handleEditStock = (stock: Stock) => {
    setEditingStock(stock._id);
    setEditStock({
      Name: stock.Name,
      count: stock.count,
      cost_per_item: stock.cost_per_item,
    });
  };

  const handleSaveEdit = async () => {
    if (!editingStock) return;

    try {
      await stockAPI.update(editingStock, editStock);
      setEditingStock(null);
      setEditStock({ Name: "", count: 0, cost_per_item: 0 });
      fetchStocks();
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingStock(null);
    setEditStock({ Name: "", count: 0, cost_per_item: 0 });
  };

  const handleDeleteStock = async (id: string) => {
    if (!confirm("Are you sure you want to delete this stock item?")) return;

    try {
      await stockAPI.delete(id);
      fetchStocks();
    } catch (error) {
      console.error("Error deleting stock:", error);
    }
  };

  const totalValue = stocks.reduce(
    (sum, stock) => sum + stock.count * stock.cost_per_item,
    0
  );
  const lowStockItems = stocks.filter((stock) => stock.count < 10).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading inventory...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Stock
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stocks.length}</div>
            <p className="text-xs text-muted-foreground">Unique stock items</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalValue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Total inventory value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Low Stock Items
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">
              Items below threshold
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search Inventory</CardTitle>
          <CardDescription>
            Find specific items in your inventory
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <div className="flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Stock Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Stock Item</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                placeholder="Item Name"
                value={newStock.Name}
                onChange={(e) =>
                  setNewStock({ ...newStock, Name: e.target.value })
                }
              />
              <Input
                type="number"
                placeholder="Count"
                value={newStock.count}
                onChange={(e) =>
                  setNewStock({
                    ...newStock,
                    count: parseInt(e.target.value) || 0,
                  })
                }
              />
              <Input
                type="number"
                placeholder="Cost per Item"
                value={newStock.cost_per_item}
                onChange={(e) =>
                  setNewStock({
                    ...newStock,
                    cost_per_item: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className="flex space-x-2 mt-4">
              <Button onClick={handleAddStock}>Add Stock</Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stock List */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Items</CardTitle>
          <CardDescription>Manage your inventory items</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredStocks.map((stock) => (
              <div
                key={stock._id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <Package className="h-8 w-8 text-blue-500" />
                  <div>
                    {editingStock === stock._id ? (
                      <div className="space-y-2">
                        <Input
                          value={editStock.Name}
                          onChange={(e) =>
                            setEditStock({ ...editStock, Name: e.target.value })
                          }
                          className="w-48"
                        />
                        <div className="flex space-x-2">
                          <Input
                            type="number"
                            placeholder="Count"
                            value={editStock.count}
                            onChange={(e) =>
                              setEditStock({
                                ...editStock,
                                count: parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-24"
                          />
                          <Input
                            type="number"
                            placeholder="Cost"
                            value={editStock.cost_per_item}
                            onChange={(e) =>
                              setEditStock({
                                ...editStock,
                                cost_per_item: parseFloat(e.target.value) || 0,
                              })
                            }
                            className="w-24"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h3 className="font-semibold">{stock.Name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Cost: ${stock.cost_per_item} per item
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  {editingStock === stock._id ? (
                    <div className="flex space-x-2">
                      <Button size="sm" onClick={handleSaveEdit}>
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancelEdit}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="text-right">
                        <div className="font-semibold">{stock.count} units</div>
                        <div className="text-sm text-muted-foreground">
                          $
                          {(stock.count * stock.cost_per_item).toLocaleString()}{" "}
                          total value
                        </div>
                      </div>
                      <Badge
                        variant={stock.count < 10 ? "destructive" : "default"}
                      >
                        {stock.count < 10 ? "Low Stock" : "In Stock"}
                      </Badge>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditStock(stock)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteStock(stock._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
