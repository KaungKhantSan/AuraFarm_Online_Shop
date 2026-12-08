import { NextFunction, Request, Response } from "express";
declare const aysncHandler: (controllerfn: (req: Request, res: Response, next: NextFunction) => Promise<void>) => (req: Request, res: Response, next: NextFunction) => void;
export default aysncHandler;
//# sourceMappingURL=asyncHandler.d.ts.map