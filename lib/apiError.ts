export class ApiError extends Error {
  public readonly status: number;

  public readonly errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number = 500,
    errors?: Record<string, string[]>
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.errors = errors;

    Object.setPrototypeOf(
      this,
      ApiError.prototype
    );
  }
}

export default ApiError;