import { Avatar, Box, Button, Modal, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import React, { Component } from "react";
import OrderModal from "./OrderModal";
// Remove this static import
// import orders from "./listOrders";

export default class OrderList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      orders: [],         // holds list from API
      order: {},          // selected order for modal
      open: false,        // modal open state
      isLoading: true,    // loading state
      error: null         // error  
    };
  }

  componentDidMount() {
    this.fetchOrders();
  }

  fetchOrders = async () => {
    try {
      const response = await fetch("http://localhost:8765/order-service/api/orders/fetchAll", {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include" // if your API requires credentials
      });
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      const data = await response.json();
      this.setState({ orders: data, isLoading: false });
    } catch (err) {
      console.error("Error fetching orders:", err);
      this.setState({ error: err.message, isLoading: false });
    }
  };

  handlOrderDetail = (order) => {
    console.log("the order is : ", order);
    this.setState({ order: order, open: true });
  };

  handleClose = () => {
    this.setState({ open: false });
  };

  render() {
    const { orders, isLoading, error } = this.state;

    if (isLoading) return <Typography>Loading orders…</Typography>;
    if (error) return <Typography color="error">Error: {error}</Typography>;
    const columns = [
      {
        field: "id",
        headerName: "ID",
        width: 90,
        description: "id of the order",
      },
      {
        field: "fullname",
        headerName: "Full Name",
        width: 400,
        description: "customer full name",
        renderCell: (params) => {
          return (
            <>
              <Avatar alt="name" sx={{ width: 30, height: 30 }}>
                {params.row.customer.firstName?.[0] || "U"}
              </Avatar>
              <Typography variant="subtitle2" sx={{ mx: 3 }}>
                {`${params.row.customer.firstName || ""} ${
                  params.row.customer.lastName || ""
                }`}
              </Typography>
            </>
          );
        },
      },
      {
        field: "mobile",
        headerName: "Mobile",
        width: 400,
        description: "customer phone number",
        valueGetter: (params) => params.row.customer.mobile,
      },
      {
        field: "total",
        headerName: "Total Amount",
        width: 300,
        description: "total amount of the order",
        valueGetter: (params) => {
          // assume each product has price property
          const total = params.row.products.reduce(
            (sum, p) => sum + (p.quantity * (p.productDto.price || 0)),
            0
          );
          return `$${total.toFixed(2)}`;
        },
      },
      {
        field: "details",
        headerName: "Order Details",
        width: 300,
        description: "the details of the order",
        renderCell: (params) => {
          const order = params.row;
          return (
            <Button
              variant="contained"
              sx={{ bgcolor: "#504099" }}
              onClick={() => this.handlOrderDetail(order)}
            >
              Order Details
            </Button>
          );
        },
      },
    ];

    return (
      <Box
        sx={{
          margin: 3,
          bgcolor: "white",
          borderRadius: 2,
          padding: 3,
          height: "100%",
        }}
      >
        <DataGrid
          sx={{
            borderLeft: 0,
            borderRight: 0,
            borderRadius: 0,
          }}
          rows={orders}
          columns={columns}
          getRowId={(row) => row.id}  // important if `id` field exists
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
          pageSizeOptions={[15, 20, 30]}
        />
        <Modal open={this.state.open} onClose={this.handleClose}>
          <Box>
            <OrderModal order={this.state.order} />
          </Box>
        </Modal>
      </Box>
    );
  }
}
