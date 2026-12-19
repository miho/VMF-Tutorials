package eu.mihosoft.vmf.tutorial08;

public class Main {
    public static void main(String[] args) {
        ObjectWithCustomBehavior object = ObjectWithCustomBehavior.newInstance();
        object.setA(2);
        object.setB(3);
        System.out.println("Sum: " + object.computeSum());

        var method = object.vmf().reflect().methodByName("computeSum").orElseThrow();
        if (!Integer.valueOf(object.computeSum()).equals(method.invoke())) {
            throw new AssertionError("The method should use the same delegate");
        }
    }
}
