# Tutorial 02b · Trim a name with a typed property

[Java lessons](../README.md#java-lessons) · [Previous](../VMF-Tutorial-02/README.md) · [Next](../VMF-Tutorial-03/README.md)

**Preview** · A form has left two spaces on either side of Ada’s name. The model from [Tutorial 02](../VMF-Tutorial-02/README.md) already has everything we need to clean it up.

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial02b/vmfmodel/Parent.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial02b/Main.java)

```java
Parent parent = Parent.newBuilder().withName("  Ada  ").build();
var name = Parent.Properties.name;

System.out.println("Before: [" + name.get(parent) + "]");
name.set(parent, name.get(parent).strip());
System.out.println("After:  [" + parent.getName() + "]");
```

`Parent.Properties.name` describes the property. It belongs to the generated type, so the same descriptor works on any `Parent`. Pass the object to `get` and `set`. The ordinary getter sees the trimmed name immediately.

A descriptor can also [observe changes](../start/java/lessons/02.md) to that property.

## Run the lesson

With JDK 21, run `./gradlew run` from this directory. On Windows, use `.\gradlew.bat run`.

```text
Before: [  Ada  ]
After:  [Ada]
```

> **Try it**
>
> Create a second parent called `"  Lin  "`. Use the same `name` descriptor to trim Lin’s name. Check that Ada’s name stays the same.
