
public class Order {
    private String orderId;
    private String customerName;
    private String address;
    private String mobile;
    private double distanceKm;
    private String priority; // High, Medium, Low
    private String preferredSlot;
    private String deliveryDate;
    private String assignedSlot;
    private String status; // Pending, Assigned, Delivered

    public Order(String orderId, String customerName, String address, String mobile,
            double distanceKm, String priority, String preferredSlot, String deliveryDate) {
        this.orderId = orderId;
        this.customerName = customerName;
        this.address = address;
        this.mobile = mobile;
        this.distanceKm = distanceKm;
        this.priority = priority;
        this.preferredSlot = preferredSlot;
        this.deliveryDate = deliveryDate;
        this.assignedSlot = "Unassigned";
        this.status = "Pending";
    }

    // Getters
    public String getOrderId() {
        return orderId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getAddress() {
        return address;
    }

    public String getMobile() {
        return mobile;
    }

    public double getDistanceKm() {
        return distanceKm;
    }

    public String getPriority() {
        return priority;
    }

    public String getPreferredSlot() {
        return preferredSlot;
    }

    public String getDeliveryDate() {
        return deliveryDate;
    }

    public String getAssignedSlot() {
        return assignedSlot;
    }

    public String getStatus() {
        return status;
    }

    // Setters
    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public void setDistanceKm(double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public void setPreferredSlot(String preferredSlot) {
        this.preferredSlot = preferredSlot;
    }

    public void setDeliveryDate(String deliveryDate) {
        this.deliveryDate = deliveryDate;
    }

    public void setAssignedSlot(String assignedSlot) {
        this.assignedSlot = assignedSlot;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public int getPriorityScore() {
        switch (priority.toLowerCase()) {
            case "high":
                return 3;
            case "medium":
                return 2;
            case "low":
                return 1;
            default:
                return 0;
        }
    }

    @Override
    public String toString() {
        return String.format("Order[%s | %s | %s | %.1f km | %s | Slot: %s | Status: %s]",
                orderId, customerName, priority, distanceKm, deliveryDate, assignedSlot, status);
    }
}
