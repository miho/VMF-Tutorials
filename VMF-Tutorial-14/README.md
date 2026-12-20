# Tutorial 14 · Document a model

[More in Java](../README.md#more-in-java) · [Previous](../VMF-Tutorial-11/README.md) · [Next](../VMF-Tutorial-15/README.md)

Use `@Doc` to carry domain documentation from the model definition into the generated Java API. Put it on a model interface to describe the type or on a getter to describe a property.

```java
@Doc("Represents a finite state machine.")
interface FSM {
    @Doc("The name of this state machine.")
    String getName();

    @Doc("The states owned by this state machine.")
    @Contains(opposite = "owningFSM")
    State[] getStates();
}
```

In the [full model](src/main/vmf/eu/mihosoft/vmf/tutorial14/vmfmodel/DocumentedModel.java), the state machine owns its states and transitions. A transition refers to its source and target states. Each transition has one owner even though it connects two states.

## Run the lesson

With JDK 21, run `./gradlew run javadoc` from `VMF-Tutorial-14`. On Windows, use `.\gradlew.bat run javadoc`.

The [example](src/main/java/eu/mihosoft/vmf/tutorial14/Main.java) prints the transition.

```text
Light switch: Off -> On (Press switch)
```

Open `build/docs/javadoc/index.html` and choose `FSM` or `FSM.Builder` to see the generated documentation. You can also inspect the generated Java sources under `build/generated-src/vmf-main`.

VMF 0.6.0 still generates some invalid `@see` links, including links to setters for collection properties. The [build](build.gradle) disables doclint for this lesson so Javadoc can produce the HTML. You may see warnings about those links.

> **Try it**
>
> Edit the `@Doc` text on `FSM.getName()`. Regenerate Javadoc and find your sentence in the HTML for `FSM`.
