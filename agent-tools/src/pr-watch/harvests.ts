/**
 * The paginated GraphQL harvests of `pr state`. The paginated, slurped
 * `gh api graphql` read walks every page of a connection and wraps the
 * pages into one array. The FULL history is the point — the view's
 * per-connection fields stop at their first page, and a reviewer leg or a
 * named commit prefix cannot be read against a bounded list.
 */

/**
 * The full `reviews` connection: the reviewer-leg source, never `latestReviews`.
 * Each review carries its author's account type and association, and its
 * first hundred line comments, by whether each replies to another (a thread
 * reply's review has one); the page carries the login the reading runs as.
 */
export const REVIEWS_QUERY = `query($owner: String!, $name: String!, $number: Int!, $endCursor: String) {
  viewer { login }
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviews(first: 100, after: $endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id author { __typename login } authorAssociation state body submittedAt commit { oid }
          comments(first: 100) { nodes { replyTo { id } } }
        }
      }
    }
  }
}`;

/**
 * The full `comments` connection: the surface a completion comment lands on.
 * `lastEditedAt` is null until the comment is edited; a null is read here as
 * the ruling's "updated timestamp equals created timestamp". `editor` names
 * who made the last edit: the connector's own rewrite of its summary is its
 * report, and anyone else's edit is not (the decision note's 2026-09-28
 * amendment). `url` is how an unavailability declaration names its comment.
 * The author's `__typename` says whether a GitHub App wrote the comment: a
 * person may hold a login that reads as an App's slug, and a comment the
 * merge tool reads as its own local review must be the App's (`local-reviews.ts`).
 * `isMinimized` says whether the comment is hidden on the pull request: a
 * hidden local review is refused by name, as an edited one is.
 */
export const COMMENTS_QUERY = `query($owner: String!, $name: String!, $number: Int!, $endCursor: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      comments(first: 100, after: $endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes { id url author { __typename login } editor { login } body createdAt lastEditedAt isMinimized }
      }
    }
  }
}`;

/** The full `commits` connection: the set a completion comment's named prefix resolves within. */
export const COMMITS_QUERY = `query($owner: String!, $name: String!, $number: Int!, $endCursor: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      commits(first: 100, after: $endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes { commit { oid } }
      }
    }
  }
}`;

/**
 * The review-request events and their removals in full (GitHub's pending
 * `reviewRequests` never lists a bot): the rounds a review bound by content
 * waits for, less those removed (`round-requests.ts`); and the dismissals,
 * each with the state of the review it dismissed.
 */
export const REQUESTS_QUERY = `query($owner: String!, $name: String!, $number: Int!, $endCursor: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      timelineItems(itemTypes: [REVIEW_REQUESTED_EVENT, REVIEW_REQUEST_REMOVED_EVENT, REVIEW_DISMISSED_EVENT], first: 100, after: $endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          __typename
          ... on ReviewRequestedEvent { createdAt requestedReviewer { __typename ... on User { login } ... on Bot { login } ... on Mannequin { login } ... on Team { slug } } }
          ... on ReviewRequestRemovedEvent { createdAt requestedReviewer { __typename ... on User { login } ... on Bot { login } ... on Mannequin { login } ... on Team { slug } } }
          ... on ReviewDismissedEvent { createdAt previousReviewState review { id } }
        }
      }
    }
  }
}`;

/**
 * The pending review requests with their code-owner mark (`gh pr view`
 * carries no mark): a request GitHub made because the code-owners file names
 * the reviewer is not a round (`round-requests.ts`).
 */
export const PENDING_REQUESTS_QUERY = `query($owner: String!, $name: String!, $number: Int!, $endCursor: String) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviewRequests(first: 100, after: $endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes { asCodeOwner requestedReviewer { __typename ... on User { login } ... on Bot { login } ... on Mannequin { login } ... on Team { slug } } }
      }
    }
  }
}`;

/** The `gh api graphql --paginate --slurp` argv for one harvest query. */
export function harvestArgs(query: string, prNumber: string, repo: string | undefined): string[] {
  const [owner, name] = repo === undefined ? ['{owner}', '{repo}'] : repo.split('/');
  return [
    'api',
    'graphql',
    '--paginate',
    '--slurp',
    '-f',
    `query=${query}`,
    '-F',
    `owner=${owner}`,
    '-F',
    `name=${name}`,
    '-F',
    `number=${prNumber}`,
  ];
}
