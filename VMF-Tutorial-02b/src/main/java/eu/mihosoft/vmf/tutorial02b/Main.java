package eu.mihosoft.vmf.tutorial02b;

public class Main {
    public static void main(String[] args) {
        Parent parent = Parent.newBuilder().withName("  Ada  ").build();
        var name = Parent.Properties.name;

        System.out.println("Before: [" + name.get(parent) + "]");
        name.set(parent, name.get(parent).strip());
        System.out.println("After:  [" + parent.getName() + "]");
    }
}
