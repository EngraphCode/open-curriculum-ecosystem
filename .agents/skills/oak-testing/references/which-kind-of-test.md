# Which kind of test

Classify by what the test does, and never by its name, its folder or the tool that it uses. If the name does not match, rename the file. A new name cures no IO: an in-process test that uses it gets a seam, or its proof moves out of the process.

| Kind                    | What it proves                                                                                                                          | What it cannot prove                  | Fakes and IO                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------- |
| **Unit**                | What one pure function returns                                                                                                          | That parts work together              | No fake, no IO                                            |
| **Integration**         | That several units, imported and called in the test's process, work together                                                            | That a running system serves its user | Simple fakes passed in, no IO                             |
| **E2E check**           | That a separately running test instance behaves rightly over its protocol: stdio for a command, HTTP for a server, the browser for a UI | Looks, and access for everybody       | IO with its instance; fakes where they serve better       |
| **Smoke check**         | That the shipped form works for a user, called as production calls it                                                                   | Detail of a feature                   | A script under plain `node`, never run by the test runner |
| **Accessibility check** | What a person using assistive technology meets                                                                                          | That the function is right            | In the browser                                            |
| **Visual check**        | That the look is stable                                                                                                                 | Behaviour                             | In the browser                                            |

"Test first" and "test and code in one commit" hold at every level.

## The mistake that is made most

An integration test is about code, and not about a running system.

```typescript
// Wrong: this drives a running system. It is an E2E check, and in the in-process run it is IO.
const response = await fetch('http://localhost:3000/api/users');

// Right: imported units work together, and the edge of the system is a simple fake.
const service = new UserService(new DatabaseAdapter({ query: () => [{ id: 1, name: 'Alice' }] }));
expect(service.getAllUsers()).toHaveLength(1);
```

- **An HTTP surface is tested below the listener:** call the handler or the middleware directly with a request and a response value. `request(app)` on an imported app opens a loopback socket, and that is IO.
- **A middleware's decision** is proven by calling that middleware alone, and never by starting the application.
- **A file called an E2E check that imports product code and runs it** is an integration test under the wrong name, and may use no IO.
- **A test-runner file that walks the real repository** and asserts something of its state is a validation script in disguise. Put the logic into a pure function with a unit test.

## Which level for this claim

1. Can one pure function carry it? Unit. Make the function if there is none.
2. Does the result rest on how parts are joined? Add one test above the unit tests: integration if imported code can show it, otherwise an E2E check.
3. Does the property belong to the built or running form, such as a missing file in the package, or a cold start? A smoke check, on that form. A unit test of the source cannot show it.
4. Does a feature cross several modules or packages? One check from outside the process, which looks for a marked piece of content in the public result, and not for a counter.

Moving every proof to the cheapest level is no saving. It leaves a gap in what is described, and a later fault finds it.

An E2E check asserts what holds for the system and its protocol. What a stub inside the product returns is proven in the package that owns the stub.

## The top of the file

At the top of a test file, say which surface each test proves (the source, the configuration, the rendered output), so that a reader knows what a green run shows.
