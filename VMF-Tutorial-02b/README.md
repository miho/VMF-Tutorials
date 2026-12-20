# Tutorial 02b · Trim a name with a typed property

[All topics](../README.md#topics) · [Previous](../VMF-Tutorial-02/README.md) · [Next](../start/java/lessons/02b.md)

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

You can also use a descriptor to [observe changes to one property](../start/java/lessons/Observe.java).

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-02b`. On Windows, use `.\gradlew.bat run`.

```text
Before: [  Ada  ]
After:  [Ada]
```

> **Try it**
>
> Create a second parent called `"  Lin  "`. Use the same `name` descriptor to trim Lin’s name. Check that Ada’s name stays the same.

[Trim two track titles with one descriptor](../start/java/lessons/Properties.java) with `sh gradlew lesson01b` from [`start`](../start/java/README.md#run-the-player).
