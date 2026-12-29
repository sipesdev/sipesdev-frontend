import { render } from "@testing-library/react";
import { PostBody } from "@/components/output/PostBody";

const BODY_WITH_EVERY_ELEMENT = `
# Heading one

## Heading two

### Heading three

A paragraph with a [link](https://sipes.dev), **bold**, *italic* and \`inline code\`.

- Bullet item

1. Numbered item

> A quote

---

\`\`\`bash
echo fenced
\`\`\`

![A photo](/blog/example/photo.jpg)

| Column |
| --- |
| Cell |
`;

describe("PostBody", () => {
  it("puts no react-markdown node prop on the DOM", () => {
    const { container } = render(<PostBody body={BODY_WITH_EVERY_ELEMENT} />);

    expect(container.querySelector("[node]")).toBeNull();
  });
});
