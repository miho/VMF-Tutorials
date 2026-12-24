# Tutorial 08 · Custom behavior and delegation

[More in Java](../README.md#more-in-java) · [Previous](../VMF-Tutorial-05/README.md) · [Next](../VMF-Tutorial-09/README.md)

Declare custom methods in the model and implement them in an ordinary Java delegate. Declare properties as getters and give custom methods names distinct from the generated accessors. [Model](src/main/vmf/eu/mihosoft/vmf/tutorial08/vmfmodel/CustomBehavior.java) · [Java delegate](src/main/java/eu/mihosoft/vmf/tutorial08/CustomBehavior.java)

For a read-only method on an atomically editable model, use a method-level
`@DelegateTo(className = "...", query = true)` and keep initialization and the
method free of side effects. [Lesson 04d](../start/java/lessons/04d.md) uses
this form to check approval. The type-level hook below executes during
construction and keeps this example outside the atomic profile.

## Declare a delegated method

```java
@DelegateTo(className = "eu.mihosoft.vmf.tutorial08.CustomBehavior")
interface ObjectWithCustomBehavior {
    int getA();
    int getB();

    @DelegateTo(className = "eu.mihosoft.vmf.tutorial08.CustomBehavior")
    int computeSum();
}
```

The method annotation sends `computeSum()` calls to the Java delegate. Implement `DelegatedBehavior<ObjectWithCustomBehavior>` to receive the model object in `setCaller()`.

```java
public class CustomBehavior implements DelegatedBehavior<ObjectWithCustomBehavior> {
    private ObjectWithCustomBehavior caller;

    @Override
    public void setCaller(ObjectWithCustomBehavior caller) {
        this.caller = caller;
    }

    public int computeSum() {
        return caller.getA() + caller.getB();
    }

    public void onObjectWithCustomBehaviorInstantiated() {
        System.out.println("Object instantiated");
    }
}
```

The annotation on the type also runs the instantiation hook. VMF looks for a no-argument method named `on<TypeName>Instantiated()` and calls it after supplying the caller.

## Call the method by name

A tool that discovers the method at runtime can call it through VMF 0.6 reflection. Look it up on the instance so the delegate receives that object as its caller.

```java
var method = object.vmf().reflect().methodByName("computeSum").orElseThrow();
var result = method.invoke(); // 5
```

The program checks that the direct and reflective calls agree. For overloaded methods, [look up the exact signature](https://github.com/miho/VMF/blob/0bffe7c4/docs/reflective-methods.md#java).

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-08`. On Windows, use `.\gradlew.bat run`. The example creates the object, sets `a` and `b` to 2 and 3, and calls `computeSum()`. [Runnable example](src/main/java/eu/mihosoft/vmf/tutorial08/Main.java)

```text
Object instantiated
Sum: 5
```

> **Try it**
>
> Change `object.setB(3)` to `object.setB(8)`. Both ways of calling the delegate should now produce `10`.
