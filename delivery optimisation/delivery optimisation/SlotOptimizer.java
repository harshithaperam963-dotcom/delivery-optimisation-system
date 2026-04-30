
import java.util.*;

public class SlotOptimizer {

    // Available delivery slots with max capacity per slot
    public static final String[] SLOTS = {
            "9 AM - 11 AM",
            "11 AM - 1 PM",
            "2 PM - 4 PM",
            "4 PM - 6 PM"
    };

    private static final int SLOT_CAPACITY = 5; // max orders per slot
    private Map<String, Integer> slotUsage = new HashMap<>();

    public SlotOptimizer() {
        for (String slot : SLOTS) {
            slotUsage.put(slot, 0);
        }
    }

    /**
     * Greedy Algorithm:
     * 1. Sort orders by priority (High > Medium > Low)
     * 2. Within same priority, sort by distance (shorter first)
     * 3. Assign preferred slot if available, else find next best
     */
    public List<Order> optimizeSlots(List<Order> orders) {
        // Reset slot usage
        for (String slot : SLOTS) {
            slotUsage.put(slot, 0);
        }

        // Sort using greedy criteria
        List<Order> sorted = new ArrayList<>(orders);
        sorted.sort((a, b) -> {
            int priorityDiff = b.getPriorityScore() - a.getPriorityScore();
            if (priorityDiff != 0)
                return priorityDiff;
            return Double.compare(a.getDistanceKm(), b.getDistanceKm());
        });

        // Assign slots greedily
        for (Order order : sorted) {
            String assigned = assignBestSlot(order.getPreferredSlot());
            if (assigned != null) {
                order.setAssignedSlot(assigned);
                order.setStatus("Assigned");
                slotUsage.put(assigned, slotUsage.get(assigned) + 1);
            } else {
                order.setAssignedSlot("No Slot Available");
                order.setStatus("Pending");
            }
        }

        return sorted;
    }

    private String assignBestSlot(String preferred) {
        // Try preferred slot first
        if (preferred != null && slotUsage.containsKey(preferred)) {
            if (slotUsage.get(preferred) < SLOT_CAPACITY) {
                return preferred;
            }
        }
        // Fallback: find next available slot in order
        for (String slot : SLOTS) {
            if (slotUsage.get(slot) < SLOT_CAPACITY) {
                return slot;
            }
        }
        return null; // all slots full
    }

    public Map<String, Integer> getSlotUsage() {
        return Collections.unmodifiableMap(slotUsage);
    }

    public int getSlotCapacity() {
        return SLOT_CAPACITY;
    }

    public Map<String, Double> getSlotUtilization() {
        Map<String, Double> utilization = new LinkedHashMap<>();
        for (String slot : SLOTS) {
            double pct = (slotUsage.getOrDefault(slot, 0) * 100.0) / SLOT_CAPACITY;
            utilization.put(slot, pct);
        }
        return utilization;
    }
}
