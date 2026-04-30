import java.util.*;

public class Main {

    private static List<Order> orderStore = new ArrayList<>();
    private static SlotOptimizer optimizer = new SlotOptimizer();
    private static int idCounter = 1000;

    public static void main(String[] args) {
        System.out.println("=== Delivery Slot Optimization System ===\n");

        // Seed demo orders
        addOrder("Alice Johnson", "12 Banjara Hills, Hyderabad", "9876543210", 4.2, "High", "9 AM - 11 AM",
                "2025-07-20");
        addOrder("Ravi Kumar", "45 Jubilee Hills, Hyderabad", "9123456780", 2.8, "Medium", "11 AM - 1 PM",
                "2025-07-20");
        addOrder("Priya Sharma", "78 Madhapur, Hyderabad", "9988776655", 6.5, "Low", "2 PM - 4 PM", "2025-07-20");
        addOrder("Arun Mehta", "33 Gachibowli, Hyderabad", "9871234560", 1.5, "High", "9 AM - 11 AM", "2025-07-20");
        addOrder("Sneha Reddy", "22 Kondapur, Hyderabad", "9765432100", 3.3, "Medium", "4 PM - 6 PM", "2025-07-20");

        // Run optimization
        List<Order> optimized = optimizer.optimizeSlots(orderStore);
        orderStore = optimized;

        // Print results
        System.out.println("Optimized Order Assignments:");
        System.out.println("--------------------------------------------------");
        for (Order o : orderStore) {
            System.out.println(o);
        }

        System.out.println("\nSlot Utilization:");
        System.out.println("--------------------------------------------------");
        optimizer.getSlotUtilization().forEach((slot, pct) -> System.out.printf("%-18s : %.0f%% (%d/%d orders)%n",
                slot, pct, optimizer.getSlotUsage().get(slot), optimizer.getSlotCapacity()));

        printStats();
    }

    public static void addOrder(String name, String address, String mobile,
            double dist, String priority, String slot, String date) {
        String id = "ORD-" + (++idCounter);
        Order o = new Order(id, name, address, mobile, dist, priority, slot, date);
        orderStore.add(o);
    }

    public static List<Order> getOrders() {
        return Collections.unmodifiableList(orderStore);
    }

    public static void printStats() {
        System.out.println("\nReport Summary:");
        System.out.println("--------------------------------------------------");
        long total = orderStore.size();
        long assigned = orderStore.stream().filter(o -> o.getStatus().equals("Assigned")).count();
        long pending = orderStore.stream().filter(o -> o.getStatus().equals("Pending")).count();
        long highPri = orderStore.stream().filter(o -> o.getPriority().equalsIgnoreCase("High")).count();

        System.out.println("Total Orders   : " + total);
        System.out.println("Assigned       : " + assigned);
        System.out.println("Pending        : " + pending);
        System.out.println("High Priority  : " + highPri);
    }
}
